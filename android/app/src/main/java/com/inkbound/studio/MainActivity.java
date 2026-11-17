package com.inkbound.studio;

import android.graphics.Color;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Draw behind the status and navigation bars on every Android version.
        // Android 15+ does this by itself; on older versions the system would otherwise
        // inset the window as well, on top of the insets the web layout already applies,
        // leaving a blank band under the status bar and above the navigation bar.
        EdgeToEdge.enable(this, SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT));
        super.onCreate(savedInstanceState);

        // The app has its own interface-size setting that scales text and controls together.
        // Letting the system font size scale text alone makes labels outgrow their buttons.
        getBridge().getWebView().getSettings().setTextZoom(100);
    }
}
