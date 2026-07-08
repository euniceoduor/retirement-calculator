import React from 'react';
import {useState, useEffect } from 'react';
import './App.css'
import { currencies as currencyDict } from "./data/currencies"
import CompoundingCalculator from './CompoundingCalculator'

function FIRECalculator ({onSubmit, fireForm}){
    //Age and years to grow
    const [birthday, setBirthday] = useState('');
    const [age, setAge] = useState('');
    const [today, setToday] = useState(
        new Date().toISOString().split("T")[0] //YYYY-MM-DD
    );
    const [retireAge, setRetireAge] = useState('');
    const [retireDate, setRetireDate] = useState('');
    const [years, setYears] = useState('');
    const [yearsToGrow, setYearsToGrow] = useState('');

    //expenses and income
    const [currency, setCurrency] = useState('');
    const [recurrent, setRecurrent] = useState('');
    const [holidays, setHolidays] = useState('');
    const [govtPension, setGovtPension] = useState('');
    const [otherIncome, setOtherIncome] = useState('');

    //Calculate required earnings
    const [withdrawalRate, setWithdrawalRate] = useState(4);
    const [inflationRate, setInflationRate] = useState(3);
    const [requiredEarnings, setRequiredEarnings] = useState('');
    const [fireNumber, setFireNumber] = useState('');

    
   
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

    //-----------------------------GET AGE--------------------------------------------------------
    const calc_age=({birthday, today}) => {
        const today_date = new Date(today);
        const birthday_date = new Date(birthday);

        let age = today_date.getFullYear() - birthday_date.getFullYear();

        const hasHadBirthdayThisYear =
            today_date.getMonth() > birthday_date.getMonth() ||
            (today_date.getMonth() === birthday_date.getMonth() &&
            today_date.getDate() >= birthday_date.getDate());

        if (!hasHadBirthdayThisYear) {
            age -= 1;
        }

        return age;
    };
    
   useEffect(() => {
           if(!birthday) {
               setAge('');
               return;
           }
   
           const get_age = calc_age({
               today,
               birthday,
           })
   
           setAge(get_age);
       }, [ birthday])
    

     //-----------------------------GET RETIREMENT_DATE--------------------------------------------------------

    const calc_retirement_date = (birthday, retireAge) => {
        const birthday_date = new Date(birthday);
        
        const retirement_date = new Date(
            (birthday_date.getFullYear() + retireAge),
            birthday_date.getMonth(),
            birthday_date.getDate(),
        )
        const day = retirement_date.getDate();
        const month = retirement_date.toLocaleString("en-GB", {month: "long"});
        const year = retirement_date.getFullYear();

        return `${day} ${month}, ${year}`;
    }

    useEffect(() => {
        if (!birthday || !retireAge) {
            setRetireDate('');
            return;
        }

        const get_retire_date = calc_retirement_date(
            birthday,
            Number(retireAge)
        )

        setRetireDate(get_retire_date);
    }, [birthday, retireAge])

    //-----------------------------GET YEARS-----------------------------------------------------------------
    const calc_years = ({today, birthday, retireAge}) => {
        const birthday_date = new Date(birthday);
        const today_date = new Date(today);
        
        const retirement_date = new Date(
            (birthday_date.getFullYear() + retireAge),
            birthday_date.getMonth(),
            birthday_date.getDate(),
        )

        const diffMs = retirement_date - today_date;
        const diffYears = diffMs/(1000*60*60*24*365.25)
        
        return Number(diffYears.toFixed(2));

    }

    useEffect(() => {
        if(!retireAge || !birthday) {
            setYears('');
            return;
        }

        const isoToday = new Date(today).toISOString().split("T")[0];
        const isoBirthday = new Date(birthday).toISOString().split("T")[0];

        const get_years = calc_years({
            retireAge: Number(retireAge),
            today : isoToday,
            birthday: isoBirthday
        })

        
        setYears(get_years);
        setYearsToGrow(get_years);
    }, [retireAge, today, birthday]);
    
    //---------------------CALC-REQUIRED-EARNINGS-------------------------------------
    const calc_required_earnings = ({recurrent, govtPension, holidays, otherIncome}) => {
        const expenses = recurrent*12 + holidays;
        const income = govtPension + otherIncome;
        const required_earnings = expenses - income;
        return required_earnings;
    }

    useEffect(() => {
        if(!recurrent) {
            setRequiredEarnings('');
        };

        const get_required_earnings = calc_required_earnings({
            recurrent: Number(recurrent),
            govtPension: Number(govtPension),
            holidays: Number(holidays),
            otherIncome: Number(otherIncome),


        })

        setRequiredEarnings(get_required_earnings);
    }, [recurrent, govtPension, holidays, otherIncome])
    
    //----------------------------CALC FIRE----------------------------------
    const calc_FIRE = ({requiredEarnings, withdrawalRate, years, inflationRate}) => {
        const investmentsRequired = requiredEarnings/ (withdrawalRate/100);
        const adjusted_investments = investmentsRequired * ((1+inflationRate/100)**years)
        return adjusted_investments
    }

    useEffect(() => {
        if(!requiredEarnings) {
            setFireNumber('');
            return;
        }

        const get_FIRE_Number = calc_FIRE({
            withdrawalRate: Number(withdrawalRate),
            inflationRate: Number(inflationRate),
            requiredEarnings: Number(requiredEarnings),
            years: Number(years),
        });

        setFireNumber(get_FIRE_Number);
    }, [withdrawalRate, inflationRate, requiredEarnings, years])


    //----------------------------------------------------------------------------

    const handleSubmit = (e) => {
        e.preventDefault();
        

        onSubmit({
            birthday,
            age,
            today,
            retireAge,
            retireDate,
            years,
            currency,
            recurrent,
            holidays,
            govtPension,
            otherIncome,
            withdrawalRate,
            inflationRate,
            requiredEarnings,
            fireNumber,

        })

    }

    //--------------------------------------------------------
    useEffect(() => {
        if (!fireForm) return;
    
        setBirthday(fireForm.birthday || '');
        setAge(fireForm.age || '');
        setToday(fireForm.today || new Date().toISOString().split("T")[0]);
        setRetireAge(fireForm.retireAge || '');
        setRetireDate(fireForm.retireDate || '');
        setYears(fireForm.years || '');

        setCurrency(fireForm.currency || '');
        setRecurrent(fireForm.recurrent || '');
        setHolidays(fireForm.holidays || '');
        setGovtPension(fireForm.govtPension || '');
        setOtherIncome(fireForm.otherIncome || '');

        setWithdrawalRate(fireForm.withdrawalRate || 4);
        setInflationRate(fireForm.inflationRate || 3);
        setRequiredEarnings(fireForm.requiredEarnings || '');
        setFireNumber(fireForm.fireNumber || '');

        
}, [fireForm]);

    return (
        
    <>

        
       
        <form onSubmit= {handleSubmit} className="form-FIRE">

            <div className = "form-field">
                <label htmlFor= "birthday">
                    When is your birthday?
                </label>
                <input
                    name = "birthday"
                    id = "birthday"
                    type = "date"
                    value={birthday}
                    onChange = {(e) => setBirthday(e.target.value)}
                />
            </div>    

            <div className = "form-field">
                <label htmlFor= "retireAge">
                    At what age would you like to retire?
                </label>
                <input
                    name = "retireAge"
                    id = "retireAge"
                    type = "number"
                    value={retireAge}
                    onChange = {(e) => setRetireAge(e.target.value)}
                />
            </div>   

                        <div className = "form-field">
                <label htmlFor ="currency">
                    What is your preferred currency for these retirement calculations?
                    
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
                <label htmlFor= "recurrent">
                    How much recurrent expenses do you expect a month while on retirement?
                </label>
                <input
                    name = "recurrent"
                    id = "recurrent"
                    type = "number"
                    value={recurrent}
                    onChange = {(e) => setRecurrent(e.target.value)}
                />
            </div> 

            <div className = "form-field">
                <label htmlFor= "holidays">
                    How much do you expect to spend on holidays per year?
                </label>
                <input
                    name = "holidays"
                    id = "holidays"
                    type = "number"
                    value={holidays}
                    onChange = {(e) => setHolidays(e.target.value)}
                />
            </div> 

            <div className = "form-field">
                <label htmlFor= "govtPension">
                    How much government pension do you expect to receive a year during retirement?
                </label>
                <input
                    name = "govtPension"
                    id = "govtPension"
                    type = "number"
                    value={govtPension}
                    onChange = {(e) => setGovtPension(e.target.value)}
                />
            </div> 

            <div className = "form-field">
                <label htmlFor= "otherIncome">
                    How much other income will you have at retirement e.g from assets in a year?
                </label>
                <input
                    name = "otherIncome"
                    id = "otherIncome"
                    type = "number"
                    value={otherIncome}
                    onChange = {(e) => setOtherIncome(e.target.value)}
                />
            </div> 

            <button type="submit">Save form</button>

        </form>
    </>

       

        
        
        
    )
}

export default FIRECalculator;