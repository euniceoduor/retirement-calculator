import React from 'react';
import {useState, useEffect } from 'react';
import './App.css'
import { currencies as currencyDict } from "./data/currencies"

function CompoundingCalculator ({ onSubmit, onClose, today, yearsToGrow, initialData}){
    const [investmentName, setInvestmentName] = useState('');
    const [currency, setCurrency] = useState('');
    const [principal, setPrincipal] = useState('');
    const [rate, setRate] = useState('');
    const [frequencyInterest, setFrequencyInterest] = useState('annually');
    const [years, setYears] = useState('');
    //const [today, setToday] = useState(
       // new Date().toISOString().split("T")[0] //YYYY-MM-DD
    //);
    
    const [deposit, setDeposit] = useState('');
    const [depositFrequency, setDepositFrequency] = useState('monthly');
    const [futureAmount, setFutureAmount] = useState('');
    const [totalDeposits, setTotalDeposits] = useState('');
    const [totalInterest, setTotalInterest] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        

        onSubmit({
            investmentName,
            currency,
            principal,
            rate,
            frequencyInterest,
            years: yearsToGrow,
            deposit,
            depositFrequency,
            futureAmount,
            totalDeposits,
            totalInterest,
            

        })

        onClose();
    }
    //-----------------------------EDITING AN EXISTING INVESTMENT----------------------
    useEffect(() => {
        if(!initialData) return;

        setInvestmentName(initialData.investmentName || '');
        setCurrency(initialData.currency || '');
        setPrincipal(initialData.principal || '');
        setRate(initialData.rate || '');
        setFrequencyInterest(initialData.frequencyInterest|| 'annually');
        setDeposit(initialData.deposit || '');
        setDepositFrequency(initialData.depositFrequency || 'monthly');
        setFutureAmount(initialData.futureAmount || '');
        setTotalDeposits(initialData.totalDeposits || '');
        setTotalInterest(initialData.totalInterest || '');
        

    }, [initialData]);

    //---------------------------YEARS----------------------------------------------------
    useEffect(()=> {
        if(!yearsToGrow) {
            setYears(0);
            return;
        }

        setYears(yearsToGrow);
        
    }, [yearsToGrow])
   
    //---------------------CURRENCIES---------------------------------------------------
    const currencyList = Object.values(currencyDict);
    const symbol = currencyDict[currency]?.symbol || "";

    const formatCurrency = (value) => {
        if(!value && value !== 0) return "";
        return new Intl.NumberFormat("en-GB" ,{
            minimumFractionDigits:2,
            maximumFractionDigits: 2,
        }).format(value)
    };

    //-----------------------------DATES--------------------------------------------------------
   

    const calc_future_amount = ({principal, rate, frequencyInterest, years, deposit, depositFrequency}) => {

        principal = Number(principal);
        rate = parseFloat(rate) || 0;
        years = Number(years);
        deposit = Number(deposit);

        let frequencyInterestNumber = 1;

        if (frequencyInterest === 'monthly'){
            frequencyInterestNumber = 12;
        } else if ( frequencyInterest === "quarterly") {
            frequencyInterestNumber = 4;
        } else if ( frequencyInterest === "bi-annually") {
            frequencyInterestNumber = 2;
        } else if ( frequencyInterest === "annually") {
            frequencyInterestNumber = 1;
        } else if ( frequencyInterest === "daily") {
            frequencyInterestNumber = 365;
        } 
            
        let depositFrequencyNumber = 12;    

        if (depositFrequency=== 'monthly'){
            depositFrequencyNumber = 12;
        } else if ( depositFrequency === "quarterly") {
            depositFrequencyNumber = 4;
        } else if ( depositFrequency === "bi-annually") {
            depositFrequencyNumber = 2;
        } else if ( depositFrequency === "annually") {
            depositFrequencyNumber = 1;
        } else if ( depositFrequency === "daily") {
            depositFrequencyNumber = 365;
        }

        if (rate === 0){
            return principal + (deposit * depositFrequencyNumber * years)
        }

        const compounded_principal = principal * ((1+ ((rate/100)/frequencyInterestNumber)) ** (frequencyInterestNumber * years))
        const compounded_deposits = (deposit* depositFrequencyNumber) *(((1+ ((rate/100)/frequencyInterestNumber)) ** (frequencyInterestNumber * years))-1)/ ((rate/100)/ frequencyInterestNumber)
        const future_value = compounded_principal + compounded_deposits

        return future_value
    }


    useEffect(() => {
        const get_future_amount = calc_future_amount({
            principal, 
            rate, 
            frequencyInterest, 
            years, 
            deposit, 
            depositFrequency
        })

        setFutureAmount(get_future_amount);
    }, [    principal, 
            rate, 
            frequencyInterest, 
            years, 
            deposit, 
            depositFrequency]);

    const calc_total_deposits = ({deposit, depositFrequency, years}) => {

        deposit = parseFloat(deposit) || 0;
        years = parseFloat(years) || 0;
        let depositFrequencyNumber = 12;    

        if (depositFrequency === 'monthly'){
            depositFrequencyNumber = 12;
        } else if ( depositFrequency === "quarterly") {
            depositFrequencyNumber = 4;
        } else if ( depositFrequency === "bi-annually") {
            depositFrequencyNumber = 2;
        } else if ( depositFrequency === "annually") {
            depositFrequencyNumber = 1;
        } else if ( depositFrequency === "daily") {
            depositFrequencyNumber = 365;
        }
        const total_deposits =  (deposit * depositFrequencyNumber * years)
        return total_deposits
    }

    const calc_interest_earned = ({principal, deposit, depositFrequency, futureAmount, years}) => {

        principal = parseFloat(principal) || 0;
        deposit = parseFloat(deposit) || 0;
        years = parseFloat(years) || 0;
        
        const future_value = parseFloat(futureAmount) || 0;

        let depositFrequencyNumber = 12;    

        if (depositFrequency=== 'monthly'){
            depositFrequencyNumber = 12;
        } else if ( depositFrequency === "quarterly") {
            depositFrequencyNumber = 4;
        } else if ( depositFrequency === "bi-annually") {
            depositFrequencyNumber = 2;
        } else if ( depositFrequency === "annually") {
            depositFrequencyNumber = 1;
        } else if ( depositFrequency === "daily") {
            depositFrequencyNumber = 365;
        }
        const total_deposits = principal + (deposit * depositFrequencyNumber * years)

        const interest_earned = future_value - total_deposits
        return interest_earned
    }

    useEffect(()=>{
        if (deposit === "") {
            setTotalDeposits(0);
            
        }

        const get_total_deposits = calc_total_deposits({
           
            deposit,
            depositFrequency,
            years,
        });

        setTotalDeposits(get_total_deposits);
    }, [  deposit, depositFrequency, years]);

    useEffect(()=>{

        const get_total_interest = calc_interest_earned({
            principal,
            deposit,
            depositFrequency,
            years,
            futureAmount,
        });

        setTotalInterest(get_total_interest);
    }, [ principal, deposit, depositFrequency, years, futureAmount]);

    return (
        <>
        <div className = "form-container">
        <form onSubmit= {handleSubmit} className="form-section">
            <div className = "form-field">
                <label htmlFor="investmentname">
                    Investment name:
                </label>
                <input
                name="investmentname"
                id = "investmentname"
                type = "text"
                value = {investmentName}
                onChange = {(e) => setInvestmentName(e.target.value)}
                />
            </div>
            
            <div className = "form-field">
                <label htmlFor ="currency">
                    Currency:
                    
                </label>
                <select
                    name="currency"
                    id="currency"
                    value={currency}
                    onChange = {(e) => setCurrency( e.target.value)}
                    
                    >
                        <option value="">Select currency</option>
                        {currencyList.map((c) => (
                            <option key = {c.code} value = {c.code}>
                                {c.code} {c.symbol}
                            </option>
                        ))}
                </select>
            </div>

            <div className = "form-field">
                <label htmlFor ="principal">
                    Principal:
                    
                </label>
                <input
                    type="number"
                    name="principal"
                    id="principal"
                    min ="0"
                    value={principal}
                    onChange = {(e) => {
                        const value = e.target.value

                        if (value < 0) {
                            setPrincipal(0);
                            return;
                        }
                        setPrincipal(value);
                    }}
                    
                />
            </div>

            <div className = "form-field">
                <label htmlFor ="rate">
                    Interest rate:
                    
                </label>
                <input
                    type="number"
                    name="rate"
                    id="rate"
                    min ="0"
                    value={rate}
                    onChange = {(e) => {
                        const value = e.target.value

                        if (value < 0) {
                            setRate(0);
                            return;
                        }
                        setRate(value);
                    }}
                    
                />
            </div>

            <div className="form-field">
                <label htmlFor ="frequencyinterest">
                    Interest payment:
                    
                </label>
                <select
                    type="text"
                    name="frequencyinterest"
                    id="frequencyinterest"
                    value={frequencyInterest}
                    onChange = {(e) => setFrequencyInterest( e.target.value)}
                    >
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="bi-annually">Bi-annually</option>
                        <option value="annually">Annually</option>
                        <option value="daily">Daily</option>
                </select>
            </div>

            <div className = "form-field">
                <label htmlFor ="years">
                    Years to invest:
                    
                </label>
                <em>{yearsToGrow}</em>
            </div>

             <div className = "form-field">
                <label htmlFor ="deposit">
                    Regular deposit:
                    
                </label>
                <input
                    type="number"
                    name="deposit"
                    id="deposit"
                    min="0"
                    value={deposit}
                    onChange = {(e) => {
                        const value = e.target.value

                        if (value < 0) {
                            setDeposit(0);
                            return;
                        }
                        setDeposit(value);
                    }}
                    
                />
            </div>

            <div className = "form-field">
                <label htmlFor ="depositfrequency">
                    Deposit frequency:
                </label>
                <select
                    type="text"
                    name="depositfrequency"
                    id="depositfrequency"
                    placeholder="monthly"
                    value={depositFrequency}
                    onChange = {(e) => setDepositFrequency( e.target.value)}
                    >
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="bi-annually">Bi-annually</option>
                        <option value="annually">Annually</option>
                        <option value="daily">Daily</option>
                </select>
            </div>
            <button type="submit">Save</button>
            <button type="button" onClick={onClose}>Cancel</button>
            </form>

            <div className ="form-results">

                <div className = "form-result">
                    Future investment value: {symbol}{formatCurrency(futureAmount)}
                </div>

                <div className = "form-result">
                    Your total deposits: {symbol}{formatCurrency(totalDeposits)}
                </div>

                <div className = "form-result">
                    Expected interest: {symbol}{formatCurrency(totalInterest)}
                </div>
            </div>

        </div>
        </>
    )
}

export default CompoundingCalculator;