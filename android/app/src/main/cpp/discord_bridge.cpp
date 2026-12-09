#define DISCORDPP_IMPLEMENTATION
#include <discordpp.h>

#include <jni.h>
#include <android/log.h>
#include <atomic>
#include <chrono>
#include <memory>
#include <mutex>
#include <thread>

namespace {
constexpr char kLogTag[] = "ModelViewerDiscord";
std::unique_ptr<discordpp::Client> client;
std::mutex clientMutex;
std::atomic<bool> callbackPumpRunning{false};
std::thread callbackPump;

void logResult(const discordpp::ClientResult& result) {
    if (result.Successful()) {
        __android_log_print(ANDROID_LOG_INFO, kLogTag, "Rich Presence updated");
    } else {
        __android_log_print(ANDROID_LOG_WARN, kLogTag, "Rich Presence update failed: %s", result.Error().c_str());
    }
}
}

extern "C" JNIEXPORT void JNICALL
Java_com_modelviewer_app_MainActivity_nativeStartDiscordPresence(JNIEnv*, jclass, jlong applicationId) {
    std::lock_guard<std::mutex> lock(clientMutex);
    if (client) {
        return;
    }

    client = std::make_unique<discordpp::Client>();
    client->SetApplicationId(static_cast<uint64_t>(applicationId));

    discordpp::Activity activity;
    activity.SetType(discordpp::ActivityTypes::Playing);
    activity.SetDetails(std::string("Inspecting 3D models"));
    activity.SetState(std::string("Model Viewer"));

    client->UpdateRichPresence(std::move(activity), logResult);

    callbackPumpRunning.store(true);
    callbackPump = std::thread([] {
        while (callbackPumpRunning.load()) {
            discordpp::RunCallbacks();
            std::this_thread::sleep_for(std::chrono::milliseconds(16));
        }
    });
}

extern "C" JNIEXPORT void JNICALL
Java_com_modelviewer_app_MainActivity_nativeStopDiscordPresence(JNIEnv*, jclass) {
    callbackPumpRunning.store(false);
    if (callbackPump.joinable()) {
        callbackPump.join();
    }

    std::lock_guard<std::mutex> lock(clientMutex);
    if (!client) {
        return;
    }

    client->ClearRichPresence();
    client->Disconnect();
    client.reset();
}
