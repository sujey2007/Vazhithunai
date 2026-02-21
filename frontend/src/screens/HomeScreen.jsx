import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Modal, TextInput, Dimensions, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Marker, Polyline } from 'react-native-maps';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  // --- SECURE API CONFIGURATION ---
  // Line 11: Add your key here. It will be hidden from the app UI.
  const GEMINI_API_KEY = '; 

  // --- States ---
  const [homeLocation, setHomeLocation] = useState(null);
  const [workLocation, setWorkLocation] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isJourneyVisible, setIsJourneyVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('HOME'); // HOME, PASSES, TICKETS, PROFILE, CHAT
  const [modalType, setModalType] = useState('home');
  const [tempLocation, setTempLocation] = useState('');

  // --- Chatbot States ---
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    { id: '1', text: "Hello! I'm your MTC Smart Assistant. Where would you like to go in Chennai today?", isBot: true }
  ]);
  const scrollViewRef = useRef();

  // Routing States
  const [startPoint, setStartPoint] = useState('');
  const [endPoint, setEndPoint] = useState('');
  const [routeStep, setRouteStep] = useState(1);

  // Ticket States
  const [ticketBusNo, setTicketBusNo] = useState('');
  const [seatCount, setSeatCount] = useState('1');
  const [showQR, setShowQR] = useState(false);

  // Filter State
  const [activeFilter, setActiveFilter] = useState('ALL');

  // --- Mock Data ---
  const mtcVerifiedBuses = [
    { no: '5C', dest: 'Royapuram', eta: '2 min', isLowFloor: true, isPink: false, occupancy: 'Plenty of space', landmark: 'Anna University Gate' },
    { no: '19B', dest: 'Kelambakkam', eta: '5 min', isLowFloor: false, isPink: true, occupancy: 'Moderate', landmark: 'LIC Stop' },
    { no: '102P', dest: 'Broadway', eta: '8 min', isLowFloor: true, isPink: true, occupancy: 'Low', landmark: 'Perumbakkam' },
    { no: '21G', dest: 'Vandalur', eta: '12 min', isLowFloor: false, isPink: false, occupancy: 'Crowded', landmark: 'Guindy TVK Estate' },
    { no: '11G', dest: 'Broadway', eta: '15 min', isLowFloor: true, isPink: false, occupancy: 'Moderate', landmark: 'T. Nagar Terminus' },
    { no: 'M70', dest: 'Thiruvanmiyur', eta: '18 min', isLowFloor: false, isPink: true, occupancy: 'Low', landmark: 'Guindy Metro' },
    { no: '23C', dest: 'Besant Nagar', eta: '22 min', isLowFloor: true, isPink: false, occupancy: 'Moderate', landmark: 'Egmore' },
    { no: '570', dest: 'Kelambakkam', eta: '25 min', isLowFloor: false, isPink: false, occupancy: 'Crowded', landmark: 'OMR Road' },
    { no: 'A1', dest: 'Thiruvanmiyur', eta: '30 min', isLowFloor: true, isPink: true, occupancy: 'Empty', landmark: 'Central' },
    { no: 'D70', dest: 'Ambattur', eta: '35 min', isLowFloor: false, isPink: false, occupancy: 'Moderate', landmark: 'Koyambedu' }
  ];

  const filteredBuses = mtcVerifiedBuses.filter(bus => {
    if (activeFilter === 'LOW_FLOOR') return bus.isLowFloor;
    if (activeFilter === 'PINK') return bus.isPink;
    return true;
  });

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
    loadSavedData();
  }, []);

  const loadSavedData = async () => {
    try {
      const savedHome = await AsyncStorage.getItem('@home_location');
      const savedWork = await AsyncStorage.getItem('@work_location');
      if (savedHome) setHomeLocation(savedHome);
      if (savedWork) setWorkLocation(savedWork);
    } catch (e) { console.error(e); }
  };

  const saveLocation = async () => {
    const key = modalType === 'home' ? '@home_location' : '@work_location';
    await AsyncStorage.setItem(key, tempLocation);
    modalType === 'home' ? setHomeLocation(tempLocation) : setWorkLocation(tempLocation);
    setIsModalVisible(false);
    setTempLocation('');
  };

  // --- Real Gemini Chat Logic ---
  const sendMessage = async () => {
    if (inputText.trim() === '' || isTyping) return;
    
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_ACTUAL_API_KEY_HERE') {
      Alert.alert("Error", "API Key is missing in the code. Please add it to Line 11.");
      return;
    }

    const userText = inputText.trim();
    const newUserMsg = { id: Date.now().toString(), text: userText, isBot: false };
    setMessages(prev => [...prev, newUserMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `You are the MTC Smart Assistant, an expert on Chennai's Metropolitan Transport Corporation. 
                Keep answers helpful, concise, and related to Chennai travel. User asks: ${userText}`
              }]
            }]
          })
        }
      );

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      const botResponse = data.candidates[0].content.parts[0].text;
      const botMsg = { id: (Date.now() + 1).toString(), text: botResponse, isBot: true };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        text: "I'm having trouble connecting to my brain. Please check your internet connection and API key.", 
        isBot: true 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const MockQRCode = () => (
    <View style={styles.qrBase}>
      <View style={styles.qrRow}>
        <View style={styles.qrSquare}><View style={styles.qrInner} /></View>
        <View style={styles.qrSquare}><View style={styles.qrInner} /></View>
      </View>
      <View style={styles.qrRow}>
        <View style={styles.qrSquare}><View style={styles.qrInner} /></View>
        <View style={styles.qrDots}>
          <View style={[styles.qrDot, { top: 0, left: 0 }]} />
          <View style={[styles.qrDot, { top: 12, right: 0 }]} />
          <View style={[styles.qrDot, { bottom: 0, left: 12 }]} />
          <View style={[styles.qrDot, { bottom: 6, right: 6 }]} />
        </View>
      </View>
    </View>
  );

  const renderHome = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Ionicons name="pulse" size={34} color="white" />
          </Animated.View>
          <View style={styles.searchBar}>
            <Ionicons name="mic" size={20} color="#FF3B30" />
            <Text style={styles.searchText}>"Search for a destination..."</Text>
          </View>
        </View>

        <View style={styles.shortcutRow}>
          <TouchableOpacity style={styles.shortcutBtn} onPress={() => setIsJourneyVisible(true)}>
            <Ionicons name="map" size={20} color="white" />
            <Text style={styles.btnText}>Route Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shortcutBtn} onPress={() => !workLocation ? (setModalType('work'), setIsModalVisible(true)) : (setRouteStep(1), setIsJourneyVisible(true))}>
            <Ionicons name="briefcase" size={20} color="white" />
            <Text style={styles.btnText} numberOfLines={1}>{workLocation || "Fix Work"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.dignityBar}>
        <Ionicons name="accessibility" size={20} color="#007AFF" />
        <View style={styles.dignityInfo}>
          <Text style={styles.dignityTitle}>Next Accessible Bus: 5C</Text>
          <Text style={styles.dignitySub}>Verified Low-Floor • Gate 2 Boarding</Text>
        </View>
      </View>

      <View style={styles.filterContainer}>
        <Text style={styles.sectionLabel}>MTC Verified Services</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {['ALL', 'LOW_FLOOR', 'PINK'].map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, activeFilter === f && styles.activeFilter]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterText, activeFilter === f && { color: 'white' }]}>{f.replace('_', ' ')}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Text style={styles.sectionTitle}>Nearest Bus Stops</Text>
      {filteredBuses.map((bus, index) => (
        <View key={index} style={styles.stopCard}>
          <View style={styles.stopHeader}>
            <View style={styles.iconCircle}><Ionicons name="bus" size={20} color="#FF3B30" /></View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.stopName}>{bus.landmark}</Text>
              <Text style={styles.landmarkLabel}>To {bus.dest}</Text>
            </View>
            <Text style={styles.etaText}>{bus.eta}</Text>
          </View>
          <View style={styles.busRow}>
            <Text style={styles.busNo}>{bus.no}</Text>
            <Text style={[styles.occText, { color: bus.occupancy === 'Crowded' ? '#FF3B30' : '#34C759' }]}>{bus.occupancy}</Text>
            <View style={[styles.walkTag, { backgroundColor: bus.isPink ? '#FFEBF0' : '#E8F5E9' }]}>
              <Text style={{ fontSize: 10, color: bus.isPink ? '#FF69B4' : '#34C759' }}>{bus.isPink ? 'PINK' : 'GENERAL'}</Text>
            </View>
          </View>
        </View>
      ))}
      <View style={{ height: 100 }} />
    </ScrollView>
  );

  const renderPasses = () => (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.pageTitle}>My Bus Passes</Text>
      <View style={styles.passCard}>
        <Ionicons name="card" size={40} color="white" />
        <View style={{ marginLeft: 15 }}>
          <Text style={styles.passType}>Monthly Student Pass</Text>
          <Text style={styles.passExpiry}>Expires in 12 days</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { marginLeft: 0, marginTop: 30 }]}>Buy New Pass</Text>
      {[{ t: 'Daily Pass', p: '₹50' }, { t: 'Weekly Pass', p: '₹300' }, { t: 'Student Monthly', p: '₹1000' }].map((item, i) => (
        <TouchableOpacity key={i} style={styles.buyPassItem}>
          <Text style={styles.buyPassText}>{item.t}</Text>
          <Text style={styles.buyPassPrice}>{item.p}</Text>
          <Ionicons name="chevron-forward" size={20} color="#8E8E8E" />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderTickets = () => (
    <View style={[styles.container, { padding: 20, justifyContent: 'center' }]}>
      {!showQR ? (
        <View style={styles.ticketForm}>
          <Text style={styles.pageTitle}>Book a Ticket</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Bus Number (e.g. 5C)"
            value={ticketBusNo}
            onChangeText={setTicketBusNo}
          />
          <TextInput
            style={styles.input}
            placeholder="Number of Seats"
            keyboardType="numeric"
            value={seatCount}
            onChangeText={setSeatCount}
          />
          <TouchableOpacity style={styles.startBtn} onPress={() => setShowQR(true)}>
            <Text style={styles.startBtnText}>BOOK TICKET</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.qrContainer}>
          <Text style={styles.modalTitle}>Your Ticket for {ticketBusNo}</Text>
          <View style={styles.qrPlaceholder}>
            <MockQRCode />
          </View>
          <Text style={{ textAlign: 'center', color: '#8E8E93', marginBottom: 20 }}>Show this to the conductor</Text>
          <TouchableOpacity style={[styles.startBtn, { width: '100%' }]} onPress={() => setShowQR(false)}>
            <Text style={styles.startBtnText}>DONE</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderProfile = () => (
    <View style={styles.container}>
      <View style={styles.profileHeader}>
        <View style={styles.avatarLarge}>
          <Ionicons name="person" size={60} color="#007AFF" />
        </View>
        <Text style={styles.userName}>Arjun Kumar</Text>
        <Text style={styles.userSub}>Verified Commuter • Member since 2024</Text>
      </View>
      <View style={{ padding: 20 }}>
        {['Ride History', 'Payment Methods', 'Notification Settings', 'Help & Support', 'Log Out'].map((item, i) => (
          <TouchableOpacity key={i} style={styles.profileLink}>
            <Text style={{ fontSize: 16, color: i === 4 ? '#FF3B30' : '#1C1C1E' }}>{item}</Text>
            <Ionicons name="chevron-forward" size={20} color="#CCC" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderChat = () => (
    <View style={{ flex: 1, backgroundColor: '#F2F2F7' }}>
      <View style={styles.chatHeader}>
        <Text style={styles.chatHeaderText}>MTC Smart Assistant</Text>
      </View>

      <ScrollView
        ref={scrollViewRef}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        style={styles.chatBody}
      >
        {messages.map((msg) => (
          <View key={msg.id} style={[styles.messageBubble, msg.isBot ? styles.botBubble : styles.userBubble]}>
            <Text style={{ color: msg.isBot ? '#000' : '#FFF', fontSize: 16 }}>{msg.text}</Text>
          </View>
        ))}
        {isTyping && (
          <View style={[styles.messageBubble, styles.botBubble, {flexDirection: 'row', alignItems: 'center'}]}>
             <ActivityIndicator size="small" color="#FF3B30" />
             <Text style={{marginLeft: 10, color: '#8E8E93'}}>Assistant is thinking...</Text>
          </View>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>

      <View style={styles.chatInputContainer}>
        <TextInput
          style={styles.chatInput}
          placeholder="Ask about routes, timings, or fares..."
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity onPress={sendMessage} style={styles.sendButton}>
          <Ionicons name="send" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {activeTab === 'HOME' && renderHome()}
      {activeTab === 'PASSES' && renderPasses()}
      {activeTab === 'TICKETS' && renderTickets()}
      {activeTab === 'PROFILE' && renderProfile()}
      {activeTab === 'CHAT' && renderChat()}

      {activeTab !== 'CHAT' && (
        <TouchableOpacity style={styles.fab} onPress={() => setActiveTab('CHAT')}>
          <Ionicons name="chatbubble-ellipses" size={28} color="white" />
        </TouchableOpacity>
      )}

      <Modal visible={isJourneyVisible} animationType="slide">
        <View style={{ flex: 1 }}>
          {routeStep === 1 ? (
            <View style={styles.routeInputContainer}>
              <TouchableOpacity onPress={() => setIsJourneyVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={30} color="black" />
              </TouchableOpacity>
              <Text style={styles.pageTitle}>Plan Your Route</Text>
              <TextInput style={styles.input} placeholder="Enter Starting Point" value={startPoint} onChangeText={setStartPoint} />
              <TextInput style={styles.input} placeholder="Enter Destination" value={endPoint} onChangeText={setEndPoint} />
              <TouchableOpacity style={styles.startBtn} onPress={() => setRouteStep(2)}>
                <Text style={styles.startBtnText}>SHOW MAP ROUTE</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <MapView
                style={{ flex: 1 }}
                initialRegion={{ latitude: 13.0827, longitude: 80.2707, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
              >
                <Marker coordinate={{ latitude: 13.0827, longitude: 80.2707 }} title={startPoint || "Start"} />
                <Marker coordinate={{ latitude: 13.0100, longitude: 80.2300 }} title={endPoint || "End"} />
                <Polyline
                  coordinates={[{ latitude: 13.0827, longitude: 80.2707 }, { latitude: 13.0100, longitude: 80.2300 }]}
                  strokeWidth={4} strokeColor="#FF3B30"
                />
              </MapView>
              <View style={styles.journeyContentFull}>
                <TouchableOpacity style={styles.backBtn} onPress={() => setRouteStep(1)}>
                  <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Route to {endPoint || "Destination"}</Text>
                <View style={styles.step}><Ionicons name="walk" size={24} /><Text style={styles.stepText}>Walk to nearest stop (5 mins)</Text></View>
                <View style={styles.step}><Ionicons name="bus" size={24} /><Text style={styles.stepText}>Board Bus 5C (Arriving in 2m)</Text></View>
                <TouchableOpacity style={styles.startBtn} onPress={() => setIsJourneyVisible(false)}><Text style={styles.startBtnText}>START NAVIGATION</Text></TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      <Modal visible={isModalVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Set {modalType === 'home' ? 'Home' : 'Work'} Location</Text>
            <TextInput style={styles.input} placeholder="e.g. T. Nagar, LIC Stop..." value={tempLocation} onChangeText={setTempLocation} autoFocus />
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setIsModalVisible(false)} style={styles.cancelBtn}><Text style={{ color: '#8E8E93' }}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity onPress={saveLocation} style={styles.saveBtn}><Text style={{ color: 'white', fontWeight: 'bold' }}>Save</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={styles.bottomNav}>
        {[
          { n: 'HOME', i: 'home' }, { n: 'PASSES', i: 'card' },
          { n: 'TICKETS', i: 'ticket' }, { n: 'PROFILE', i: 'person' }
        ].map((tab) => (
          <TouchableOpacity key={tab.n} onPress={() => { setActiveTab(tab.n); setShowQR(false); }} style={styles.navItem}>
            <Ionicons name={tab.i} size={24} color={activeTab === tab.n ? '#FF3B30' : '#8E8E93'} />
            <Text style={[styles.navText, { color: activeTab === tab.n ? '#FF3B30' : '#8E8E93' }]}>{tab.n}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { backgroundColor: '#FF3B30', padding: 20, paddingTop: 60, borderBottomLeftRadius: 35, borderBottomRightRadius: 35 },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  searchBar: { flex: 1, flexDirection: 'row', backgroundColor: '#fff', marginLeft: 15, padding: 12, borderRadius: 18, alignItems: 'center' },
  searchText: { flex: 1, marginLeft: 10, color: '#8E8E93', fontSize: 13 },
  shortcutRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 25 },
  shortcutBtn: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.25)', padding: 14, borderRadius: 15, width: '48%', alignItems: 'center', justifyContent: 'center' },
  btnText: { color: 'white', fontWeight: 'bold', marginLeft: 8, fontSize: 12 },
  dignityBar: { margin: 20, padding: 15, backgroundColor: '#E1F0FF', borderRadius: 20, flexDirection: 'row', alignItems: 'center' },
  dignityTitle: { color: '#007AFF', fontSize: 14, fontWeight: 'bold' },
  dignitySub: { color: '#007AFF', fontSize: 11 },
  filterContainer: { paddingHorizontal: 20 },
  filterChip: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, borderWidth: 1, borderColor: '#EEE', marginRight: 10, backgroundColor: '#FFF' },
  activeFilter: { backgroundColor: '#FF3B30', borderColor: '#FF3B30' },
  filterText: { fontSize: 12, fontWeight: 'bold', color: '#8E8E93' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginLeft: 20, marginTop: 20, marginBottom: 10 },
  sectionLabel: { fontSize: 12, fontWeight: 'bold', color: '#8E8E93', marginBottom: 10 },
  stopCard: { marginHorizontal: 20, marginBottom: 15, padding: 15, backgroundColor: '#fff', borderRadius: 20, elevation: 3 },
  stopHeader: { flexDirection: 'row', alignItems: 'center' },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF0F0', justifyContent: 'center', alignItems: 'center' },
  stopName: { fontSize: 16, fontWeight: 'bold' },
  landmarkLabel: { fontSize: 12, color: '#8E8E93' },
  busRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, borderTopWidth: 0.5, borderColor: '#EEE', paddingTop: 10 },
  busNo: { fontSize: 18, fontWeight: '800', width: 60 },
  occText: { flex: 1, fontSize: 12, fontWeight: 'bold', marginLeft: 10 },
  walkTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  etaText: { color: '#FF3B30', fontWeight: 'bold', fontSize: 16 },
  bottomNav: { flexDirection: 'row', height: 80, backgroundColor: '#FFF', borderTopWidth: 1, borderColor: '#EEE', paddingBottom: 20 },
  navItem: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  navText: { fontSize: 10, marginTop: 4 },
  pageTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  passCard: { backgroundColor: '#5856D6', padding: 25, borderRadius: 25, flexDirection: 'row', alignItems: 'center' },
  passType: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  passExpiry: { color: 'rgba(255,255,255,0.7)' },
  buyPassItem: { flexDirection: 'row', padding: 20, backgroundColor: 'white', borderRadius: 15, marginBottom: 10, alignItems: 'center' },
  buyPassText: { flex: 1, fontWeight: '600' },
  buyPassPrice: { marginRight: 15, color: '#34C759', fontWeight: 'bold' },
  input: { backgroundColor: '#F2F2F7', padding: 15, borderRadius: 12, marginBottom: 15, fontSize: 16 },
  qrContainer: { padding: 30, backgroundColor: 'white', borderRadius: 30, alignItems: 'center', width: '90%', alignSelf: 'center', elevation: 10 },
  qrPlaceholder: { marginVertical: 30, padding: 25, backgroundColor: '#F8F9FA', borderRadius: 25 },
  qrBase: { width: 140, height: 140 },
  qrRow: { flexDirection: 'row', justifyContent: 'space-between', height: '50%' },
  qrSquare: { width: 60, height: 60, borderWidth: 12, borderColor: 'black', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  qrInner: { width: 15, height: 15, backgroundColor: 'black' },
  qrDots: { width: 60, height: 60, position: 'relative' },
  qrDot: { width: 15, height: 15, backgroundColor: 'black', position: 'absolute' },
  profileHeader: { alignItems: 'center', padding: 40, backgroundColor: '#FFF', borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  avatarLarge: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#E1F0FF', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  userName: { fontSize: 22, fontWeight: 'bold' },
  userSub: { color: '#8E8E93', marginTop: 5 },
  profileLink: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 18, borderBottomWidth: 0.5, borderColor: '#EEE' },
  startBtn: { backgroundColor: '#FF3B30', padding: 18, borderRadius: 15, alignItems: 'center' },
  startBtnText: { color: 'white', fontWeight: 'bold' },
  routeInputContainer: { padding: 40, flex: 1, justifyContent: 'center' },
  closeBtn: { position: 'absolute', top: 50, right: 30 },
  backBtn: { position: 'absolute', top: 20, left: 20, backgroundColor: '#FF3B30', width: 45, height: 45, borderRadius: 25, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  journeyContentFull: { flex: 1, backgroundColor: 'white', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, marginTop: -30 },
  modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)', padding: 20 },
  modalContent: { backgroundColor: 'white', padding: 25, borderRadius: 25 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
  cancelBtn: { marginRight: 20 },
  saveBtn: { backgroundColor: '#FF3B30', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  step: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  stepText: { marginLeft: 15, fontSize: 16 },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    backgroundColor: '#FF3B30',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  chatHeader: {
    backgroundColor: '#FF3B30',
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center'
  },
  chatHeaderText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold'
  },
  chatBody: {
    flex: 1,
    padding: 15,
  },
  messageBubble: {
    padding: 15,
    borderRadius: 20,
    marginBottom: 10,
    maxWidth: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 5,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 5,
  },
  chatInputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderColor: '#EEE',
    alignItems: 'center'
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    padding: 12,
    borderRadius: 20,
    fontSize: 16,
    marginRight: 10
  },
  sendButton: {
    backgroundColor: '#007AFF',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center'
  }
});