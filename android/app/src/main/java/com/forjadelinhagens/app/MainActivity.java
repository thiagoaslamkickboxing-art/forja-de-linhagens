package com.forjadelinhagens.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ForjaSharePlugin.class); // relatório do Grimório e partida exportada (antes do super)
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Pacote Completo baixado dentro do app (ver ForjaWebViewClient)
        bridge.setWebViewClient(new ForjaWebViewClient(bridge));
    }
}
