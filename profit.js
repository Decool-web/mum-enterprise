import React, {useState, useEffect, useRef, } from "react";
import {View, StyleSheet, TouchableOpacity, ImageBackground, Animated, Pressable, Text, Image} from 'react-native';
import { getDb } from "./db";
 export default function Profit(){
    const [amount, setPrincipal] = useState('');
    const [monthlyProfit, setmonthlyProfit ] = useState('')
    const slideXL = useRef(new Animated.Value(0)).current;
    const slideXR = useRef(new Animated.Value(0) ).current;
    const containeranim = useRef(new Animated.Value(1)).current;
    const [indicator, setIndicator] = useState(true);
    const [unpaidamount, setUnpaidamount] =useState('0')
    useEffect(()=>{
       Animated.timing(slideXL, {
       toValue: -140  ,
       duration: 3000,
       useNativeDriver: true, 
       }).start();
       Animated.timing(slideXR,{
        toValue: 140,
        duration: 3000,
        useNativeDriver: true,
       }).start();
       Animated.timing(containeranim, {
        toValue: 35,
        duration: 3000,
        useNativeDriver: true,
       }).start();
        const mydb = async ()=>{
        const database = await getDb();
        let result = await database.getAllAsync('select sum(cast(principal_amount as real)) as total_amount from customers where status = ?  ', ['PAID'] );
        let total = result[0]?.total_amount ?? 0;
        const cashin = await database.getAllAsync('select sum(cast(cash_back as real)) as cashback from customers WHERE status = ?', ['PAID']);
        const unpaid = await database.getAllAsync('select sum(cast(cash_back as real)) as notpaid from customers where status = ?', ['NOT_PAID']);
        const unpaidcash = unpaid[0]?.notpaid ?? 0;
        setUnpaidamount(unpaidcash);
        const returnedcash = cashin[0]?.cashback ?? 0 ;
        const profit = returnedcash - total
        if(profit < 0){
            setIndicator(false);
        }
        result = await database.getAllAsync('select sum(cast(principal_amount as real)) as total_amount from customers ' );
        total = result[0]?.total_amount ?? 0;
        setmonthlyProfit(profit);
        setPrincipal(total);

    };
    mydb();
    }, [slideXL, slideXR, containeranim]);
   
    return(
        <ImageBackground source={require('./images/images (18).jpeg')} style={styles.body}>
              <Animated.Image source={require('./images/rod.png')} style={{width: 40, height: 390, zIndex: 1,   transform: [{translateX: slideXL}]}} />
                <Animated.Image source={require('./images/rod.png')}  style={{width: 40, height: 390, zIndex: 1, transform:[{translateX: slideXR}]}}/>
            <Animated.View style={[styles.container, {transform: [{scaleX: containeranim}]}]}>
             <View style={styles.textc}>
                <Text style={styles.heading}>Profit Made</Text>
                <Text style= {styles.texts}> Principal Amount:  {parseInt(amount).toLocaleString('en-TZ')} Tzshs</Text>
                <Text style={styles.texts}> Profit : <Text style={{color: indicator? 'green' : 'red'}}> {parseInt(monthlyProfit).toLocaleString('en-TZ')} Tzshs</Text></Text>
                <Text style={styles.texts}>Unpaid Amount: <Text style={{color: unpaidamount > 0? 'red' : 'green'}}>{parseInt(unpaidamount).toLocaleString('en-TZ')} Tzshs</Text></Text>
                </View> 
            </Animated.View>
        </ImageBackground>
    )
 } 
 const styles = StyleSheet.create(
    {
        body:{
        flex: 1,
        flexDirection:'row',
        justifyContent: 'center',
        alignItems: 'center',
        width: 'contain',
        height: 'contain',
        },
        container: {
            width: 10,
            height: 300,
            backgroundColor: '#fff',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'absolute',
        },
        textc:{
            transform:[{scaleX: 1/60}],
            width: 500,
            backgroundColor: '#fff',
            height: 300,
            paddingTop: 50,
           alignItems: 'center',
           gap: 10
        },
        heading: {
            position: 'absolute',
            top: 0,
            fontSize: 40,
            textDecorationLine: 'underline',
            textShadowColor: '#000',
            textShadowOffset: {width: 2, height: 2},
            textShadowRadius: 5,
            color: 'gold'
        },
        texts: {
            fontSize: 20,
            width: '100%',
            paddingLeft: 20,
            fontStyle: "normal",
            fontWeight: 'bold',
            textShadowColor: '#000',
            textShadowOffset: {width: 1, height: 1},
            textShadowRadius: 3,
            margin: 5
        }
    }
 )