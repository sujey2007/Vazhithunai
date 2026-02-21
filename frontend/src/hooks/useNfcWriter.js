import NfcManager, { NfcTech } from 'react-native-nfc-manager';

export const useNfcWriter = () => {
  const writeToCard = async (rechargeData) => {
    try {
      // 1. Start the NFC hardware
      await NfcManager.requestTechnology(NfcTech.Ndef);
      
      // 2. Prepare the payload (Simulating the Singara Chennai Card update)
      const bytes = Array.from(rechargeData).map(c => c.charCodeAt(0));
      
      // 3. Write to the physical card via phone NFC
      await NfcManager.ndefHandler.writeNdefMessage([
        { type: 'text', value: rechargeData }
      ]);
      
      console.log("Card Successfully Activated!");
      return true;
    } catch (ex) {
      console.warn("NFC Write Error:", ex);
      return false;
    } finally {
      // 4. Stop the NFC scan
      NfcManager.cancelTechnologyRequest();
    }
  };

  return { writeToCard };
};