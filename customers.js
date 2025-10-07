import React, {useState, useEffect, useRef}  from "react";
import {View, Text, ImageBackground, TouchableOpacity, Pressable, ScrollView,
  TextInput, FlatList, StyleSheet,
  Modal, Button, 
  Alert} from 'react-native';
import * as SQLite from 'expo-sqlite';
import { getDb } from "./db";
export default function Customers(){
    const [db, setDb] = useState(null)
    const [customers, setCustomers] =useState([]);
    const header = ['id', 'name', 'phone', 'Principal ', 'Cash-in', 'taken_date', 'Return_date', 'status', 'Action', 'Delete Entries'];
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
      const [check, setCheck] = useState(false);
      const [deleteModal, setdeleteModal] = useState(false)
      const Edit = async (id)=>{
        const rows = await db.getAllAsync('select * from customers where id = ?', [id]);
        rows.map((item, index)=>{
          setNAme(item.name);
          setAmount(item.principal_amount);
          setPhone(item.phoneNumber);
          setRate('0.1');
          setid(id);
          setDate(item.return_date);
          setCashback(item.cash_back);
        })
        setModalvisible(true)
      }
      const  submit = async ()=>{
        await db.runAsync('update customers set name = ?, principal_amount =?, phoneNumber = ?, cash_back =?, return_date=? where id =?', [name, amount, phone, parseFloat(cashback), date, id])
        const rows = await db.getAllAsync('select * from customers order by id desc');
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
       const  mydb = async()=>{
        try{
           const database = await  getDb();
           if(!database){
            console.log('failed');
            return;
           }
           setDb(database);
           const users = await database.getAllAsync('select * from customers order by id desc');
           setCustomers(users);
        } catch(err){
          console.error('Db Error in file', err);
        }
        }
        mydb()
    }, []);
    const paid = async ()=>{
      await db.runAsync('update customers set status =? where id =?', ['PAID', id]);
      const users = await db.getAllAsync('select * from customers order by id desc');
      setCustomers(users);
      setNAme('');
      setid('');
      setPaidModal(false);
    }
    const cleardata = ()=>{
      setNAme('');
      setid('');
      setPaidModal(false);
      setdeleteModal(false);
      setCheck(false);
    }
    const deleteEntry = async ()=>{
      await db.runAsync('delete from customers where id = ?', [id]);
      const users = await db.getAllAsync('select * from customers');
      setCustomers(users);
      alert(name + 'has been deleted successfully');
      setNAme('');
      setid('');
      setdeleteModal(false);
      setCheck('');
    }
    return(
        <ImageBackground style={styles.body} source={require('./images/1000_F_363037182_pxdQlbPXSdQvripjapD7V7TTd6Tt3Xli.webp')}>
          <Text style={styles.heading}>Mum Lemunke's Cash Book</Text>
          <View style={styles.table} >
            <View style={styles.head} >
              <View style={[styles.cell, {width: 25, height: 40, backgroundColor: 'purple'}]}>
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
                  <Text key={index} style={[styles.cell, {width: 25}]}>{item.id}</Text>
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
                        <Text style={[styles.cell, ]}>{item.status}</Text>
                        <View style={styles.cell}>
                         <View style={styles.buttons}>
                          <Pressable disabled={item.status ==='PAID'} style={({pressed})=>[styles.btn, {backgroundColor: pressed || item.status === 'PAID'? '#323232' : '#323298'}]}
                            onPress={()=>Edit(item.id)}><Text style={{fontSize: 20}}>Edit</Text></Pressable>
                          <Pressable disabled={item.status === 'PAID'} onPress={()=>{
                            setid(item.id);
                            setNAme(item.name);
                            setPaidModal(true);
                            }} style={[styles.btn, {backgroundColor: item.status === 'PAID'? '#323232':'#329832'}]} ><Text style={{fontSize: 20}}>Paid</Text></Pressable>
                         </View>
                        </View>
                         <View style={[styles.cell,{justifyContent: 'center', alignItems: 'center'}]}><Pressable style={[styles.btn, {backgroundColor: '#993212'}]}
                        onPress={()=>{
                          setNAme(item.name);
                          setid(item.id);
                          setdeleteModal(true);
                        }} ><Text style={{fontSize: 20}}>Delete</Text></Pressable></View>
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
                    <TextInput style={md.input} placeholder="Full Name" value={name} onChangeText={setNAme} placeholderTextColor='#999'/>
                      <TextInput style={md.input} placeholder="Phone Number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} placeholderTextColor='#999'/>
                        <TextInput style={md.input} placeholder="Enter Amount" keyboardType="numeric" value={amount} onChangeText={setAmount} placeholderTextColor='#999'/>
                          <TextInput style={md.input} placeholder="Cash in" keyboardType="numeric" value={cashback} onChangeText={setCashback} placeholderTextColor='#999'/>
                          <TextInput style={md.input} placeholder="Edit Return date"  value={date} onChangeText={setDate} placeholderTextColor='#999'/>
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
                <Modal animationType="slide" visible={deleteModal} transparent={true}>
                  <View style={styles.deleteModal}>
                    <View style={styles.deletecontainer}>
                      <Text>Are you sure you want to delete {name} with Id {id}? Note all the details will be deleted and it won't be reversible</Text>
                      <View style={{flexDirection: 'row', alignItems: 'center', gap: 2,}}>
                        <Text>i have read terms and conditions.</Text>
                        <TouchableOpacity style={styles.checkcontainer} onPress={()=>setCheck(!check)}><View style={{flex: 1, display: check? 'flex': 'none'}}><View style={styles.check}></View>
                        <View style={styles.check1}></View></View></TouchableOpacity>
                      </View>
                      <View style={styles.mdbuttons}>
                         <TouchableOpacity style={[styles.mdbtn, {backgroundColor: check? 'green' : '#323232', width: 60}]}  disabled={!check}
                         onPress={()=> deleteEntry()}><Text>Delete</Text></TouchableOpacity>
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
        textAlign: 'center',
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
      },
      deleteModal:{
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
      },
      deletecontainer:{
        backgroundColor: '#f1f1f1',
        width: 300,
        borderRadius: 10,
        padding: 10,
      },
      checkcontainer:{
        width: 20,
        height: 20,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center'
      },
      check:{
      width: 1.5,
      height: 12,
      backgroundColor: '#323232',
      transform: [{rotate: '45deg'}, {translateY: 1}, {translateX: 5.7}]
      },
      check1:{
       width: 1.5,
       height: 9,
       backgroundColor: '#323232',
       transform: [{rotate: "-45deg"}, {translateY: -5.7}]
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