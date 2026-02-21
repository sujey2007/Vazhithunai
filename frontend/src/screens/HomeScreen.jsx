import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Alert, Modal, TextInput, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [homeLocation, setHomeLocation] = useState(null);
  const [workLocation, setWorkLocation] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isJourneyVisible, setIsJourneyVisible] = useState(false);
  
  // Journey Plan specific states
  const [startPoint, setStartPoint] = useState('');
  const [endPoint, setEndPoint] = useState('');
  const [showItinerary, setShowItinerary] = useState(false);
  
  const [modalType, setModalType] = useState('home'); 
  const [tempLocation, setTempLocation] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL'); 

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
    loadSavedLocations();
  }, []);

  const loadSavedLocations = async () => {
    try {
      const savedHome = await AsyncStorage.getItem('@home_location');
      const savedWork = await AsyncStorage.getItem('@work_location');
      if (savedHome) setHomeLocation(savedHome);
      if (savedWork) setWorkLocation(savedWork);
    } catch (e) { console.error("Failed to load locations", e); }
  };

  const saveLocation = async () => {
    try {
      const key = modalType === 'home' ? '@home_location' : '@work_location';
      await AsyncStorage.setItem(key, tempLocation);
      if (modalType === 'home') setHomeLocation(tempLocation);
      else setWorkLocation(tempLocation);
      setIsModalVisible(false);
      setTempLocation('');
      Alert.alert("Success", `${modalType === 'home' ? 'Home' : 'Work'} location fixed!`);
    } catch (e) { console.error("Failed to save", e); }
  };

  const handleShortcutPress = (type) => {
    const loc = type === 'home' ? homeLocation : workLocation;
    if (!loc) {
      setModalType(type);
      setIsModalVisible(true);
    } else {
      // Auto-fill journey for shortcuts
      setStartPoint('Current Location');
      setEndPoint(loc);
      setShowItinerary(true);
      setIsJourneyVisible(true);
    }
  };

  const handlePlanJourney = () => {
    if (startPoint.trim() === '' || endPoint.trim() === '') {
      Alert.alert("Missing Info", "Please enter both starting and drop points.");
      return;
    }
    setShowItinerary(true);
  };

  const resetJourneyModal = () => {
    setIsJourneyVisible(false);
    setShowItinerary(false);
    setStartPoint('');
    setEndPoint('');
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* HEADER: Search & Smart Shortcuts */}
        <View style={styles.header}>
          <View style={styles.topRow}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <Ionicons name="pulse" size={34} color="white" />
            </Animated.View>
            <View style={styles.searchBar}>
              <Ionicons name="mic" size={20} color="#FF3B30" />
              <Text style={styles.searchText}>"The stop near LIC..."</Text>
            </View>
          </View>

          <View style={styles.shortcutRow}>
            <TouchableOpacity style={styles.shortcutBtn} onPress={() => handleShortcutPress('home')}>
              <Ionicons name="home" size={20} color="white" />
              <Text style={styles.btnText} numberOfLines={1}>{homeLocation ? homeLocation : "Fix Home"}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.shortcutBtn} onPress={() => handleShortcutPress('work')}>
              <Ionicons name="briefcase" size={20} color="white" />
              <Text style={styles.btnText} numberOfLines={1}>{workLocation ? workLocation : "Fix Work"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Mobility with Dignity Status Bar */}
        <View style={styles.dignityBar}>
          <Ionicons name="accessibility" size={20} color="#007AFF" />
          <View style={styles.dignityInfo}>
            <Text style={styles.dignityTitle}>Next Accessible Bus: <Text style={{fontWeight:'bold'}}>5C</Text></Text>
            <Text style={styles.dignitySub}>Verified Low-Floor • Gate 2 Boarding</Text>
          </View>
        </View>

        {/* FILTERS */}
        <View style={styles.filterContainer}>
          <Text style={styles.sectionLabel}>MTC Verified Services</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
            <TouchableOpacity 
              style={[styles.filterChip, {borderColor: '#34C759', backgroundColor: '#E8F5E9'}]}
              onPress={() => setIsJourneyVisible(true)}
            >
               <Ionicons name="map" size={14} color="#34C759" />
               <Text style={[styles.filterText, {color: '#34C759'}]}>Journey Plan</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.filterChip, activeFilter === 'LOW_FLOOR' && styles.activeFilter, {borderColor: '#007AFF'}]}
              onPress={() => setActiveFilter(activeFilter === 'LOW_FLOOR' ? 'ALL' : 'LOW_FLOOR')}
            >
               <Ionicons name="body" size={14} color={activeFilter === 'LOW_FLOOR' ? 'white' : '#007AFF'} />
               <Text style={[styles.filterText, {color: activeFilter === 'LOW_FLOOR' ? 'white' : '#007AFF'}]}>Low-Floor</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.filterChip, activeFilter === 'PINK' && styles.activePinkFilter, {borderColor: '#FF69B4'}]}
              onPress={() => setActiveFilter(activeFilter === 'PINK' ? 'ALL' : 'PINK')}
            >
               <Ionicons name="woman" size={14} color={activeFilter === 'PINK' ? 'white' : '#FF69B4'} />
               <Text style={[styles.filterText, {color: activeFilter === 'PINK' ? 'white' : '#FF69B4'}]}>Pink Bus</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Bus stop list placeholder */}
        <Text style={styles.sectionTitle}>Nearest bus stop</Text>
        <View style={styles.stopCard}>
          <View style={styles.stopHeader}>
            <View style={styles.iconCircle}><Ionicons name="bus" size={20} /></View>
            <View style={{flex: 1, marginLeft: 12}}>
              <Text style={styles.stopName}>B M Birla Planetarium</Text>
              <Text style={styles.landmarkLabel}>📍 "The stop near Anna University Gate"</Text>
            </View>
          </View>
          <View style={styles.busRow}>
            <Text style={styles.busNo}>5C</Text>
            <View style={{ flex: 1, marginLeft: 15 }}>
              <Text style={styles.busDest}>To Royapuram</Text>
            </View>
            <Text style={styles.etaText}>2 min</Text>
          </View>
        </View>
      </ScrollView>

      {/* MODAL: Journey Plan Input & Itinerary */}
      <Modal visible={isJourneyVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.journeyContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{showItinerary ? "Travel Details" : "Where to?"}</Text>
              <TouchableOpacity onPress={resetJourneyModal}>
                <Ionicons name="close-circle" size={28} color="#FF3B30" />
              </TouchableOpacity>
            </View>
            
            {!showItinerary ? (
              <View>
                <View style={styles.inputWrapper}>
                  <Ionicons name="radio-button-on" size={18} color="#34C759" />
                  <TextInput 
                    style={styles.journeyInput} 
                    placeholder="Starting point..." 
                    value={startPoint} 
                    onChangeText={setStartPoint} 
                  />
                </View>
                <View style={styles.inputWrapper}>
                  <Ionicons name="location" size={18} color="#FF3B30" />
                  <TextInput 
                    style={styles.journeyInput} 
                    placeholder="Drop point..." 
                    value={endPoint} 
                    onChangeText={setEndPoint} 
                  />
                </View>
                <TouchableOpacity style={styles.planBtn} onPress={handlePlanJourney}>
                   <Text style={styles.planBtnText}>FIND BEST BUS</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView style={styles.itinerary}>
                <View style={styles.itineraryHeader}>
                  <Text style={styles.routeSummary}>{startPoint} ➔ {endPoint}</Text>
                </View>

                <View style={styles.step}>
                  <Ionicons name="walk" size={20} color="#8E8E93" />
                  <View style={styles.stepLine} />
                  <Text style={styles.stepText}>Walk 5 mins to <Text style={{fontWeight:'bold'}}>B.M. Birla Planetarium</Text></Text>
                </View>
                
                <View style={styles.step}>
                  <Ionicons name="bus" size={20} color="#FF3B30" />
                  <View style={styles.stepLine} />
                  <Text style={styles.stepText}>Board <Text style={{fontWeight:'bold'}}>Bus 5C</Text> (Low-Floor Accessible)</Text>
                </View>

                <View style={styles.step}>
                  <Ionicons name="flag" size={20} color="#34C759" />
                  <Text style={styles.stepText}>Arrive at <Text style={{fontWeight:'bold'}}>{endPoint}</Text></Text>
                </View>

                <TouchableOpacity style={styles.startBtn} onPress={resetJourneyModal}>
                   <Text style={styles.startBtnText}>START NAVIGATION</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* MODAL: Set Location (Home/Work) */}
      <Modal visible={isModalVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Set {modalType === 'home' ? 'Home' : 'Work'} Destination</Text>
            <TextInput style={styles.input} placeholder="e.g. T. Nagar, LIC Stop..." value={tempLocation} onChangeText={setTempLocation} autoFocus />
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setIsModalVisible(false)} style={styles.cancelBtn}><Text style={{color: '#8E8E93'}}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity onPress={saveLocation} style={styles.saveBtn}><Text style={{color: 'white', fontWeight: 'bold'}}>Save</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <TouchableOpacity style={styles.fab}>
        <Ionicons name="chatbubbles" size={28} color="white" />
        <View style={styles.aiBadge}><Text style={styles.aiBadgeText}>AI</Text></View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { backgroundColor: '#FF3B30', padding: 20, paddingTop: 60, borderBottomLeftRadius: 35, borderBottomRightRadius: 35 },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  searchBar: { flex: 1, flexDirection: 'row', backgroundColor: '#fff', marginLeft: 15, padding: 12, borderRadius: 18, alignItems: 'center' },
  searchText: { flex: 1, marginLeft: 10, color: '#8E8E93', fontSize: 13, fontStyle: 'italic' },
  shortcutRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 25 },
  shortcutBtn: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.25)', padding: 14, borderRadius: 15, width: '48%', justifyContent: 'center', alignItems: 'center' },
  btnText: { color: 'white', fontWeight: 'bold', marginLeft: 8, fontSize: 12, maxWidth: '80%' },
  dignityBar: { margin: 20, padding: 15, backgroundColor: '#E1F0FF', borderRadius: 20, flexDirection: 'row', alignItems: 'center', borderLeftWidth: 6, borderLeftColor: '#007AFF' },
  dignityInfo: { flex: 1, marginLeft: 12 },
  dignityTitle: { color: '#007AFF', fontSize: 14, fontWeight: 'bold' },
  dignitySub: { color: '#007AFF', fontSize: 11, marginTop: 2 },
  filterContainer: { paddingHorizontal: 20, marginBottom: 10 },
  sectionLabel: { fontSize: 12, fontWeight: 'bold', color: '#8E8E93', marginBottom: 10 },
  filterRow: { flexDirection: 'row' },
  filterChip: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, borderWidth: 1.5, marginRight: 12, alignItems: 'center', backgroundColor: '#fff', borderColor: '#E5E5EA' },
  activeFilter: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  activePinkFilter: { backgroundColor: '#FF69B4', borderColor: '#FF69B4' },
  filterText: { fontSize: 12, fontWeight: 'bold', marginLeft: 6 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginLeft: 20, marginTop: 15 },
  stopCard: { margin: 20, padding: 20, backgroundColor: '#fff', borderRadius: 25, elevation: 6 },
  stopHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F2F2F7', justifyContent: 'center', alignItems: 'center' },
  stopName: { fontSize: 17, fontWeight: 'bold' },
  landmarkLabel: { fontSize: 12, color: '#8E8E93', marginTop: 3 },
  busRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 18, borderTopWidth: 1, borderTopColor: '#F2F2F7' },
  busNo: { fontSize: 24, fontWeight: '900', color: '#1C1C1E', width: 55 },
  etaText: { fontSize: 20, fontWeight: 'bold', color: '#FF3B30' },
  fab: { position: 'absolute', bottom: 30, right: 20, width: 68, height: 68, borderRadius: 34, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center', elevation: 12 },
  aiBadge: { position: 'absolute', top: -2, right: -2, backgroundColor: '#FFD60A', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10, borderWidth: 2, borderColor: '#fff' },
  aiBadgeText: { fontSize: 11, fontWeight: '900', color: '#000' },
  
  // Modal & Journey Styles
  modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)', padding: 20 },
  modalContent: { backgroundColor: 'white', padding: 25, borderRadius: 25, elevation: 20 },
  journeyContent: { backgroundColor: 'white', padding: 25, borderRadius: 30, elevation: 25 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#1C1C1E' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F2F2F7', borderRadius: 15, paddingHorizontal: 15, marginBottom: 15 },
  journeyInput: { flex: 1, padding: 15, fontSize: 16 },
  planBtn: { backgroundColor: '#FF3B30', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  planBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  itinerary: { marginTop: 10 },
  itineraryHeader: { backgroundColor: '#F2F2F7', padding: 15, borderRadius: 12, marginBottom: 20 },
  routeSummary: { fontWeight: 'bold', color: '#FF3B30', textAlign: 'center' },
  step: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 70 },
  stepLine: { position: 'absolute', left: 9, top: 25, width: 2, height: 45, backgroundColor: '#E5E5EA' },
  stepText: { marginLeft: 15, fontSize: 16, color: '#444' },
  startBtn: { backgroundColor: '#007AFF', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 20 },
  startBtnText: { color: 'white', fontWeight: 'bold' },
  input: { backgroundColor: '#F2F2F7', borderRadius: 12, padding: 15, fontSize: 16, marginBottom: 25 },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
  cancelBtn: { marginRight: 25 },
  saveBtn: { backgroundColor: '#FF3B30', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 }
});