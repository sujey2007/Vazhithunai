import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const CardWriterScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>NFC Card Activator</Text>
      <Text>Hold your Singara Chennai Card to the back of the phone.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 }
});

// THIS LINE IS CRITICAL - DO NOT REMOVE
export default CardWriterScreen;