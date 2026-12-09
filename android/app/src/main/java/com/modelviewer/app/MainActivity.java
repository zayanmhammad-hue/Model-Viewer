package com.modelviewer.app;

import android.os.Bundle;

import com.discord.socialsdk.DiscordSocialSdkInit;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final long DISCORD_APPLICATION_ID = 1580239797430259915L;

    static {
        System.loadLibrary("discord_bridge");
    }

    private static native void nativeStartDiscordPresence(long applicationId);
    private static native void nativeStopDiscordPresence();

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        DiscordSocialSdkInit.setEngineActivity(this);
        nativeStartDiscordPresence(DISCORD_APPLICATION_ID);
    }

    @Override
    public void onDestroy() {
        nativeStopDiscordPresence();
        super.onDestroy();
    }
}
