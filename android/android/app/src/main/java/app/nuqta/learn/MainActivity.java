package app.nuqta.learn;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    /** Closes the panel on top, as Escape does on a computer, and says whether there was one. */
    private static final String CLOSE_PANEL = "(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();"
        + "if(!d)return false;if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true})()";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // The system bars lie over deep blue in both themes, so their icons are light.
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setAppearanceLightStatusBars(false);
        bars.setAppearanceLightNavigationBars(false);

        // Back closes a panel, then returns to the last screen, and leaves the app only from the first one.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView page = getBridge().getWebView();
                page.evaluateJavascript(CLOSE_PANEL, closed -> {
                    if ("true".equals(closed)) return;
                    if (page.canGoBack()) page.goBack();
                    else moveTaskToBack(true);
                });
            }
        });
    }
}
