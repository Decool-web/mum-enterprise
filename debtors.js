import React, {useState, useEffect, useRef}  from "react";
import {View, Text, ImageBackground, TouchableOpacity, Pressable, ScrollView,
  TextInput, FlatList, StyleSheet,
  Modal, Button, 
  Alert} from 'react-native';
import * as SQLite from 'expo-sqlite';
import { getDb } from "./db";
export default function Debtors(){
    const [db, setDb] = useState(null)
    const [customers, setCustomers] =useState([]);
    const header = ['id', 'name', 'phone', 'Principal ', 'Cash-in', 'taken_date', 'Return_date', 'status', 'Action'];
    const headerscroll = useRef(null);
    const bodyScroll = useRef(null);
    const [modalvisible, setModalvisible] = useState(false);
    const [paidmodal, setPaidModal] = useState(false)
      const [name, setNAme]  = useState('');
      const [phone, setPhone] = useState('');
      const [amount, setAmount] = useState('');
      const [rate, setRate] = useState('');
      const [cashback, setCashback] = useState('');
      const [id, setid] = useState('');
      const [date, setDate] = useState('');
      const [indicator, setIndicator] = useState(false);
      const Edit = async (id)=>{
        const rows = await db.getAllAsync('select * from customers where id = ?', [id]);
        rows.map((item, index)=>{
          setNAme(item.name);
          setAmount(item.principal_amount);
          setPhone(item.phoneNumber);
          setRate('0.1');
           setDate(item.return_date);
          setid(id)
          setCashback(item.cash_back);
        })
        setModalvisible(true)
      }
      const  submit = async ()=>{
          const cashback = parseFloat(amount) * (1 + (parseFloat(rate)*parseFloat(weeks)));
        await db.runAsync('update customers set name = ?, principal_amount =?, phoneNumber = ?, cash_back =?, return_date=? where id =?', [name, amount, phone, parseFloat(cashback), date, id])
        const rows = await db.getAllAsync('select * from customers where status=? order by id desc', ['NOT_PAID']);
        if(rows.length === 0){
          setIndicator(true);
        }
        setCustomers(rows);
        setModalvisible(false);
        Alert.alert('User has been edited');
      }
      
    const syncScroll = (scrollRef, x)=>{
      if(scrollRef.current){
        scrollRef.current.scrollTo({x, animated: false});
      }
    }
    useEffect(()=>{
       async function mydb(){
           const database = await  getDb();
           setDb(database);
           const users = await database.getAllAsync('select * from customers  where status=? order by id desc', ["NOT_PAID"]);
           if(users.length === 0){
            setIndicator(true);
           }
           else {
             setCustomers(users);
           }
          
        }
        mydb()
    }, []);
    const paid = async ()=>{
      await db.runAsync('update customers set status =? where id =?', ['PAID', id]);
      const users = await db.getAllAsync('select * from customers where status=? order by id desc', ["NOT_PAID"]);
      setCustomers(users);
      setNAme('');
      setid('');
      setPaidModal(false);
    }
    const cleardata = ()=>{
      setNAme('');
      setid('');
      setPaidModal(false);
    }
    return(
        <ImageBackground style={styles.body} source={require('./images/images (15).jpeg')}>
        { indicator?  <Text style={styles.heading}>No Debtors available</Text> : <Text style={styles.heading}>Mum Lemunke's Debtors</Text>}
          <View style={[styles.table, {display: indicator? 'none' : 'flex'}]}>
            <View style={styles.head} >
              <View style={[styles.cell, {width: 40, height: 40, backgroundColor: 'purple'}]}>
                <Text style={{fontSize: 22, alignItems: 'center', justifyContent: 'center',  fontWeight: 'bold'}}>{header[0]}</Text>
              </View>
               <View style={[styles.cell, { height: 40, backgroundColor: 'purple', justifyContent: 'center',
                alignItems: 'center', width: 100
               }]}>
                <Text style={{fontSize: 22,  fontWeight: 'bold'}}>{header[1]}</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} ref={headerscroll} scrollEnabled={false}  >
                {header.slice(2).map((item, index)=>(
                  <Text key={index} style={[styles.cell, {fontWeight: 'bold', height: 40, justifyContent: 'center', color: 'black', fontSize: 22, backgroundColor: 'purple'}]} >{item}</Text>
                ))}
              </ScrollView>
            </View>
            <ScrollView>
            <View style={styles.data}>
              <View>
                {customers.map((item, index)=>(
                  <Text key={index} style={[styles.cell, {width: 40}]}>{item.id}</Text>
                ))}
              </View>
               <View>
                {customers.map((item, index)=>(
                  <Text key={index} style={[styles.cell, {width: 100, textAlign: 'left', paddingRight: 0} ]}>{item.name}</Text>
                ))}
              </View>
               <ScrollView  scrollEventThrottle={16}  style={styles.scroll}  onScroll={(event)=>{
                const x= event.nativeEvent.contentOffset.x;
                syncScroll(headerscroll, x);
               }}>
                  {customers.map((item, index)=>(
                    <View  key={index} style={styles.row} >
                       <Text style={styles.cell}>{item.phoneNumber}</Text>
                        <Text style={styles.cell}>{parseInt(item.principal_amount).toLocaleString('en-TZ')}</Text>
                        <Text style={styles.cell}>{parseInt(item.cash_back).toLocaleString('en-TZ')}</Text>
                        <Text style={styles.cell}>{new Date(item.Date_borrowed + 'Z').toLocaleString()}</Text>
                        <Text style={styles.cell}>{item.return_date}</Text>
                        <Text style={styles.cell}>{item.status}</Text>
                        <View style={styles.cell}>
                         <View style={styles.buttons}>
                          <Pressable disabled={item.status ==='PAID'} style={({pressed})=>[styles.btn, {backgroundColor: pressed || item.status === 'PAID'? '#323232' : '#323298'}]}
                            onPress={()=>Edit(item.id)}><Text style={{fontSize: 20}}>Edit</Text></Pressable>
                          <Pressable style={[styles.btn, {backgroundColor: item.status === 'PAID'? '#323232':'#329832'}]} onPress={()=>{
                               setid(item.id);
                            setNAme(item.name);
                            setPaidModal(true);
                          }} ><Text style={{fontSize: 20}}>Paid</Text></Pressable>
                         </View>
                        </View>
                    </View>
                  ))}
                </ScrollView>
            </View>
            </ScrollView>
          </View>
             <Modal animationType="slide" visible={modalvisible}  transparent={false} onRequestClose={()=>{
                  setModalvisible(false);
                }}>
                  <View style={md.overlay}>
                   <View style={md.container}>
                    <Text style={md.header}>Edit Customer</Text>
                    <TextInput style={md.input} placeholder="Full Name" value={name} onChangeText={setNAme} placeholderTextColor="#999"/>
                      <TextInput style={md.input} placeholder="Phone Number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} placeholderTextColor='#999'/>
                        <TextInput style={md.input} placeholder="Enter Amount" keyboardType="numeric" value={amount} onChangeText={setAmount} placeholderTextColor='#999'/>
                         <TextInput style={md.input} placeholder="Enter Rate" keyboardType="numeric" value={rate} onChangeText={setRate} placeholderTextColor='#999'/>
                          <TextInput style={md.input} placeholder="Cash in" keyboardType="numeric" value={cashback} onChangeText={setCashback} placeholderTextColor='#999'/>
                           <TextInput style={md.input} placeholder="Edit Date"  value={date} onChangeText={setDate} placeholderTextColor='#999'/>
                        <View style={md.button}>
                          <TouchableOpacity style={md.cancelbtn} onPress={()=>setModalvisible(false)}>
                            <Text style={md.cancelText}>Cancel</Text>
                          </TouchableOpacity>
                          <TouchableOpacity style={md.submitBtn}onPress={()=> submit()} ><Text style={md.submitText} >Edit Loan</Text></TouchableOpacity>
                        </View>
                    
                   </View>
                  </View>
                </Modal>
                <Modal animationType="slide"  visible={paidmodal} onRequestClose={()=>setPaidModal(false)} transparent={true}>
                  <View style={styles.modal}>
                    <View style={styles.modalcontainer}>
                    <Text style={{fontSize: 20}}>You are about to clear the debt of {name} with user id:{id}, Do you want to clear it?</Text>
                    <View style={styles.mdbuttons}>
                      <TouchableOpacity style={styles.mdbtn} onPress={()=>paid()}><Text>Yes</Text></TouchableOpacity>
                      <TouchableOpacity style={[styles.mdbtn, {backgroundColor: '#983232'}]} onPress={()=> cleardata()}><Text>No</Text></TouchableOpacity>
                    </View>
                    </View>
                  </View>
                </Modal>
        </ImageBackground>
    )
}
const styles= StyleSheet.create(
    {
      body:{
        flex: 1,
        justifyContent: 'center',
        paddingLeft: 5
      },
      head:{
        flexDirection: 'row'
      },
      row:{
        flexDirection: 'row',
      },
      cell: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#ffd700',
        width: 150,
        height: 60,
        textAlign: 'left',
        borderTopStartRadius: 5,
        color: '#f1f1f1',
        fontSize: 17,
        paddingRight: 2,
        justifyContent: 'center'
      },
      data:{
        flexDirection: 'row'
      },
      scroll:{
        flexDirection: 'row'
      },
      table:{
        maxWidth: 500,
        height: 600
      },
      heading:{
        width: '100%',
        textAlign: 'center',
        fontSize: 25,
        color: '#ffd700',
        fontFamily: 'serif',
        fontStyle: 'italic'
        
      },
      buttons:{
        flexDirection: 'row',
        gap: 30,
        alignItems: 'center',
        paddingRight: 20
      },
      btn:{
        borderRadius: 5,
        padding: 2
      },
      modal:{
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
      },
      modalcontainer:{
        backgroundColor: '#f1f1f1',
        width: 250,
        padding: 10,
        borderRadius: 10,
      },
      mdbuttons:{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 100,
        marginTop: 5
      },
      mdbtn:{
        backgroundColor: 'green',
        borderRadius: 5,
        padding: 3,
        width: 50,
        alignItems: 'center'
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