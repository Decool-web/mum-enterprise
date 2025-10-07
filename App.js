import React from "react";
import * as SplashScreen from 'expo-splash-screen';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator } from '@react-navigation/native-stack';
import { useState, useEffect, useRef } from "react";
import {View, StyleSheet, Text, TextInput, FlatList, Button, Animated, TouchableOpacity,
  ImageBackground, Pressable, Modal,
  Alert} from 'react-native';
import Debtors from "./debtors";
import Customers from "./customers";
import Profit from "./profit";
import { getDb } from "./db";
const stack =  createNativeStackNavigator();
function HomeScreen({navigation}){
  SplashScreen.preventAutoHideAsync();
  const dot = useRef(new Animated.ValueXY({x: 0, y: 0})).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const [modalvisible, setModalvisible] = useState(false);
  const [name, setNAme]  = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [weeks, setWeeks] = useState('');
    const [db, setDb] = useState(null);
  const [futuredate, seFuturedate] = useState('');
  const [duration, setduration]  = useState('');
  const [displayamount, setDisplayamount] = useState('');
  const handledisplay = (text)=>{
    const clean =text.replace(/\D/g, "");
    setAmount(clean);
    if(clean){
      const formatted = Number(clean).toLocaleString('en-TZ');
      setDisplayamount(formatted);
    }
    else{
      setDisplayamount('');
    }
  }
  const handleInputchange = (text)=>{
    setduration(text);
    if(text.includes('month')){
      setWeeks(parseInt(text) * 4);
    }
    else {
        setWeeks(text);
    }
  
     const match  = text.match(/(\d+)\s*(week|weeks|month|months)/i);
    if(match){
      const number = parseInt(match[1]);
      const unit = match[2].toLowerCase();
      const today = new Date();
      let newDate = new Date(today);
      if (unit.includes('week')){
        newDate.setDate(today.getDate() + number * 7);
      }
      else if(unit.includes('month')){
        newDate.setMonth(today.getMonth() + number );

      }
      seFuturedate(newDate.toDateString());
    }
  }
  useEffect(()=>{
    setTimeout(async () => {
      await SplashScreen.hideAsync();
    }, 2000);
    const Animation =Animated.loop(
      Animated.sequence([
        Animated.timing(dot, {
          toValue: {x: 345, y: 0},
          duration : 200,
          useNativeDriver: false,
        }),
        Animated.timing(dot, {
          toValue: {x: 345, y: -510},
          duration: 100,
          useNativeDriver: false,
        }),
        Animated.timing(dot, {
          toValue: {x: 0, y: -510},
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.timing(dot, {
          toValue:{x: 0, y:0},
          duration: 100,
          useNativeDriver: false,
        }),
      ])
    );
    Animation.start();
    Animated.loop(
      Animated.sequence(
        [
          Animated.timing(opacity,{
            toValue: 0.3,
            duration: 20,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 20,
            useNativeDriver: true,
          })
        ]
      )
    ).start();
    const initdb = async ()=>{
      const db = await getDb();
      await db.execAsync(`CREATE TABLE IF NOT EXISTS customers(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
         name VARCHAR(50),
         phoneNumber varchar(20),
          Date_borrowed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ,
           principal_amount VARCHAR(20),
            cash_back VARCHAR(20) default '-', 
            return_date VARCHAR(20), 
        status TEXT DEFAULT 'NOT_PAID' )`);
        setDb(db);
    }
    initdb()
  }, [])
  const submit = async ()=>{
    if(name == '' || amount == '' || phone == '' || weeks == '' || rate == ''){
      alert('please fill all fields');
      return;
    }
    const pattern  = phone.match(/^0[67]\d{8}$/);
    if(!pattern){
      alert('phone pattern doesnt match');
      return;
    }
    const cashback = parseFloat(amount) * (1 + (parseFloat(rate)*parseFloat(weeks)));
    await db.runAsync(`insert into customers(name, phoneNumber, principal_amount, cash_back, return_date) values(?,?,?,?,?)`, [name, phone, amount, cashback, futuredate]);
    setAmount('');
    setNAme('');
    setPhone('');
    setRate('');
    setWeeks('');
    seFuturedate('');
    setduration('');
    setDisplayamount('');
    setModalvisible(false);
  }
  return (
    <ImageBackground source={require('./images/images (11).jpeg')} style={{flex: 1, alignItems: 'center', justifyContent: 'center',}}>
      <Text style={styles.header}>Mum Enterprise</Text>
      <ImageBackground source={require('./images/images (10).jpeg')} imageStyle={{borderRadius: 15}} style={styles.container}>
      <Pressable style ={({pressed})=> [{backgroundColor: pressed? 'gold' : 'lightblue'}, styles.button]}
       onPress={()=> navigation.navigate('customers')}>
        <Text style={{fontSize: 25}}>Customers</Text>
      </Pressable>
       <Pressable style ={({pressed})=> [{backgroundColor: pressed? 'gold' : 'lightblue'}, styles.button]} onPress={()=> setModalvisible(true)}>
        <Text style={{fontSize: 25}} >Give Loan</Text>
      </Pressable>
       <Pressable style ={({pressed})=> [{backgroundColor: pressed? 'gold' : 'lightblue'}, styles.button]}
       onPress={()=> navigation.navigate('Debtors')}>
        <Text style={{fontSize: 25}}>Debtors</Text>
      </Pressable>
       <Pressable style ={({pressed})=> [{backgroundColor: pressed? 'gold' : 'lightblue'}, styles.button]}
       onPress={()=> navigation.navigate('Profit')}>
        <Text style={{fontSize: 25}}>profit made</Text>
      </Pressable>
      </ImageBackground>
      <Modal animationType="slide" visible={modalvisible} transparent={false} onRequestClose={()=>{
        setModalvisible(false);
      }}>
        <View style={md.overlay}>
         <View style={md.container}>
          <Text style={md.header}>New Loan</Text>
          <TextInput style={md.input} placeholder="Full Name" value={name} onChangeText={setNAme} placeholderTextColor='#999'/>
            <TextInput style={md.input} placeholder="Phone Number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} placeholderTextColor={'#999'}/>
              <TextInput style={md.input} placeholder="Enter Amount" keyboardType="numeric" value={displayamount} onChangeText={handledisplay} placeholderTextColor='#999'/>
               <TextInput style={md.input} placeholder="Enter Rate" keyboardType="numeric" value={rate} onChangeText={setRate}placeholderTextColor="#999"/>
                <TextInput style={md.input} placeholder="Number of weeks or months"  value={duration} onChangeText={handleInputchange} placeholderTextColor='#999'/>
              <View style={md.button}>
                <TouchableOpacity style={md.cancelbtn} onPress={()=>setModalvisible(false)}>
                  <Text style={md.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={md.submitBtn} onPress={()=> submit()}><Text style={md.submitText} >Submit Loan</Text></TouchableOpacity>
              </View>
          
         </View>
        </View>
      </Modal>
      <Animated.View style={[styles.star,{transform: dot.getTranslateTransform()}]}>
        <Animated.View style={{backgroundColor: '#323298', opacity, width: 5, height: 5}}></Animated.View>
      </Animated.View>
    </ImageBackground>
  );
}
export default function App(){
  return(
    <NavigationContainer >
      <stack.Navigator initialRouteName="Home" screenOptions={{headerShown: false}}>
        <stack.Screen name='Home'  component={HomeScreen}/>
        <stack.Screen name = 'customers' component={Customers}/>
        <stack.Screen name = 'Debtors' component={Debtors}/>
        <stack.Screen name = 'Profit' component={Profit}/>
       </stack.Navigator>
    </NavigationContainer>
  )
}
const styles = StyleSheet.create(
  {
    container: {
        width: '98%',
        alignItems: 'center',
        height: '80%',
        justifyContent: 'center',
        overflow: 'hidden',
        gap: 25
    },
    button: {
      padding: 10,
      borderRadius: 10,
      width: 250,
      alignItems: "center"
    },
    header:{
      fontWeight: 'bold',
      fontSize: 28,
      letterSpacing: 1,
      overflow: 'hidden',
      textAlign: 'center',
      color: '#e94560',
      textTransform: 'uppercase',
      textDecorationLine: 'underline'
    },
    star:{
      width: 5,
      height: 5,
      borderRadius: 10,
      backgroundColor: '#fff',
      shadowColor: '#fff',
      shadowOffset: {width: 0, height: 0},
      shadowOpacity: 1,
      shadowRadius: 10,
      elevation: 20,
      position: 'absolute',
      left: -1,
      bottom: 188,
      overflow: 'hidden'
    }
  }
);
const md =StyleSheet.create(
  {
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center'
    },
    container: {
      width: '85%',
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 20,
      elevation: 10
    },
    header: {
      fontSize: 22,
      fontWeight: 'bold',
      marginBottom: 15,
      textAlign: 'center',
      color: '#800080'
    },
    input: {
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 10,
      padding: 12,
      marginVertical: 8,
      fontSize: 16,
    },
    cancelbtn: {
      flex: 1,
      marginLeft: 5,
      padding: 12,
      borderRadius: 10,
      backgroundColor: '#eee',
      alignItems: 'center'
    },
    cancelText:{
      fontWeight: 'bold',
      color: '#444'
    },
    submitBtn:{
      flex: 1,
      marginLeft: 5,
      padding: 12,
      borderRadius: 10,
      backgroundColor: '#ffd700',
      alignItems: 'center'
    },
    submitText:{
      fontWeight: 'bold',
      color: '#000'
    },
    button:{
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 15,
    }

  }
)