package com.forjadelinhagens.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Pacote Completo baixado dentro do app (ver ForjaWebViewClient)
        bridge.setWebViewClient(new ForjaWebViewClient(bridge));
    }
}
