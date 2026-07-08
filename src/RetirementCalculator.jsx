import { useState, useEffect } from 'react'
import './App.css'
import CompoundingCalculator from './CompoundingCalculator'
import FIRECalculator from './FIRECalculator'
import { currencies as currencyDict } from "./data/currencies"
import { fxRates2026 as fxRates } from "./data/currencies"

function RetirementCalculator() {
     
    const [loaded, setLoaded] = useState(false); 
    const [today, setToday] = useState(null);
    const [fireForm, setFireForm] = useState(null);
    const [editingInvestment, setEditingInvestment] = useState(null);

    //currencies
   
  
    const formatCurrency = (value) => {
        if(!value && value !== 0) return "";
            return new Intl.NumberFormat("en-GB" ,{
                minimumFractionDigits:2,
                maximumFractionDigits: 2,
            }).format(value)
        };
    

    //investments
        const [showForm, setShowForm] = useState(false);  
        const [investments, setInvestments] = useState([]);
        const [investmentsToday, setInvestmentsToday] = useState('');
        const [investmentsFuture, setInvestmentsFuture] = useState('');
        const [investmentsTodayConverted, setInvestmentsTodayConverted] = useState('');
        const [investmentsFutureConverted, setInvestmentsFutureConverted] = useState('');
        const [investmentsDeficit, setInvestmentsDeficit] = useState('');
        const [yearsToGrow, setYearsToGrow] = useState(null);
        const [safeWithdrawal, setSafeWithdrawal] = useState('');
    
    //years to grow
    useEffect(() => {
        if(!fireForm) return;
       
        setYearsToGrow(fireForm.years);
        setToday(fireForm.today);
    })
    
    //Load saved investments on first render
    useEffect(() => {

        const savedFire = localStorage.getItem("fireForm");
        const savedInvestments =localStorage.getItem("investments");
        if (savedFire) {
            setFireForm(JSON.parse(savedFire))
        }
        if (savedInvestments) {
            setInvestments(JSON.parse(savedInvestments))
        }
        setLoaded(true);
    }, []);
    
    //Save investments and FIRE Form when it changes

     useEffect(() => {
        if (loaded) {
            localStorage.setItem("fireForm", JSON.stringify(fireForm));
            localStorage.setItem("investments", JSON.stringify(investments));
        }
    }, [fireForm, investments, loaded]);

    


    //adding a new investment

     const addInvestment = (investmentData) => {
    
            const investment = {
                id: crypto.randomUUID(),
                ...investmentData,
                futureDate: fireForm.retireDate
            }
    
            setInvestments (prev => [...prev, investment]);
            setShowForm(false);
        }
        
    useEffect(() => {
        if (!fireForm?.retireDate) return;

        setInvestments(prev =>
            prev.map(inv => ({
                ...inv,
                futureDate: fireForm.retireDate
            }))
        );
    }, [fireForm?.retireDate]);

    //Edit an existing investment
    const startEditing = (investment) => {
        setEditingInvestment(investment);
        setShowForm(true);
    }

    const updateInvestment = (updatedData) => {
        setInvestments(prev => 
            prev.map( inv =>
                inv.id === editingInvestment.id? {
                    ...inv,
                    ...updatedData,
                    futureDate: fireForm.retireDate
                }
                : inv
            )
        );
        setEditingInvestment(null);
        setShowForm(false);
    }

    //remove an investment
    const removeInvestment = (id) => {
        setInvestments((investments) => investments.filter((inv) => inv.id !== id));
    };

    // Calc of investments value today
    const calcInvestmentsToday = (investments) => {
            const totals ={};
            
            for (const inv of investments){
                const currency = inv.currency;
                const principal = Number(inv.principal) || 0;

                if(!totals[currency]) {
                    totals[currency] = 0;
                }
                totals[currency] += principal;
            }
                return totals;
    }
    
    useEffect(() => {
            if (investments.length === 0) {
                setInvestmentsToday({});
                return;
            }
    
            const getInvestmentsValueToday = calcInvestmentsToday(
                investments
            )
    
            setInvestmentsToday(getInvestmentsValueToday);
    }, [investments]);

    const calcConvertedInvestmentsToday= (investmentsToday, fireForm, fxRates) => {
        let total = 0;
        const fireCurrency = fireForm.currency || "GBP";
        const fireRate =fxRates[fireCurrency];

        for (const [currency, amount] of Object.entries(investmentsToday)) {
            const rate = fxRates[currency];

            if(!rate) continue;
            total += (amount * (rate/fireRate));
        }
        return total;
    }

    useEffect(() => {
        if(investments.length === 0){
            setInvestmentsTodayConverted('');
            return;
        }

        const get_today= calcConvertedInvestmentsToday(
            investmentsToday,
            fireForm,
            fxRates
        )

        setInvestmentsTodayConverted(get_today);

    }, [investmentsToday, fireForm])
    
    // Calc of future value of investments
        const calcInvestmentsFuture = (investments) => {
            const totals ={};
            
            for (const inv of investments){
                const currency = inv.currency;
                const future = Number(inv.futureAmount) || 0;

                if(!totals[currency]) {
                    totals[currency] = 0;
                }
                totals[currency] += future;
            }
                return totals;
    }
    
    useEffect(() => {
            if (investments.length === 0) {
                setInvestmentsFuture({});
                return;
            }
    
            const getInvestmentsValueFuture = calcInvestmentsFuture(
                investments
            )
    
            setInvestmentsFuture(getInvestmentsValueFuture);
    }, [investments])


    const calcConvertedInvestmentsFuture= (investmentsFuture, fireForm, fxRates) => {
        let total = 0;
        const fireCurrency = fireForm.currency || "GBP";
        const fireRate =fxRates[fireCurrency];

        for (const [currency, amount] of Object.entries(investmentsFuture)) {
            const rate = fxRates[currency];

            if(!rate) continue;
            total += (amount * (rate/fireRate));
        }
        return total;
    }

    useEffect(() => {
        if(!fireForm){
            setInvestmentsFutureConverted('');
            return;
        }

        const get_future = calcConvertedInvestmentsFuture(
            investmentsFuture,
            fireForm,
            fxRates,
            
        
        )
        setInvestmentsFutureConverted(get_future);

    }, [investmentsFuture, fireForm]);

    //Safewithdrawal at retirement
    const calcSafeWithdrawal = (investmentsFutureConverted) => {
        const withdrawal = investmentsFutureConverted * 0.04;
        return withdrawal;
    }

    useEffect(()=> {
        if(!investmentsFutureConverted) {
            setSafeWithdrawal('');
            return;
        }

        const get_withdrawal = calcSafeWithdrawal(
            investmentsFutureConverted
        );

        setSafeWithdrawal(get_withdrawal);
    }, [investmentsFutureConverted]);


    //Calculate deficit at retirement

    const calcInvestmentsDeficit = (investmentsFuture, fireForm, fxRates)  => {
        const fireCurrency = fireForm.currency || "GBP";
        const fireTarget = Number(fireForm?.fireNumber) || 0;

        const totalsFireCurrency = calcConvertedInvestmentsFuture(
            investmentsFuture,
            fireForm,
            fxRates
        )

        const deficit = fireTarget- totalsFireCurrency;

        return deficit;
    }

    useEffect(() => {
        if(!fireForm){
            setInvestmentsDeficit('');
            return;
        }

        const get_deficit = calcInvestmentsDeficit(
            investmentsFuture,
            fireForm,
            fxRates,
            
        
        )
        setInvestmentsDeficit(get_deficit);

    }, [investmentsFuture, fireForm])


  return(
    <>
    
    <h1>Tupange Yajayo</h1>
    <h3>Peek into the future</h3>

    {/*------------FIREFORM--------------*/}

    <div className="form-container">
        <FIRECalculator 
            fireForm = {fireForm}
            onSubmit = {(data) => {
                setFireForm(data);
                setYearsToGrow(data.years);
                setToday(data.today);
                console.log("yearsToGrow from FIRE:", data.years);

        }}/> 
    </div>

    {/*------------INVESTMENTS--------------*/}
    <div className="form-container">
        
        <button
                onClick = {() => setShowForm(!showForm)}
                >
                +Add an investment
        </button>


        <div>
                { showForm && (
                    <CompoundingCalculator
                    yearsToGrow={yearsToGrow}
                    today= {today}
                    onSubmit = {editingInvestment? updateInvestment : addInvestment}
                    onClose = {() => {
                        setShowForm(false);
                        setEditingInvestment(null);
                    }}
                    initialData = {editingInvestment}
                    />
                )}
        </div>
 
        <div>
            { investments.map(inv => (
                    
            <div key={inv.id} className="investment-card">
                    
                        
                <div className = "investment-header">
                    <strong>{inv.investmentName}</strong> 
                </div>

                <div className = "investment-details">
                    <div>
                        <span className='label'>Principal today:</span> 
                        {inv.currency} {formatCurrency(inv.principal)}
                    </div>
                    
                    <div>
                        <span className="label">Expected total deposits:</span> 
                        {inv.currency} {formatCurrency(inv.totalDeposits)}
                    </div>

                    <div>
                        <span className="label">Expected investment value at {inv.futureDate}: </span><br/>
                        <strong className='future-value'>{inv.currency} {formatCurrency(inv.futureAmount)}</strong>    
                            
                    </div>

                </div>
       
                <button onClick={() => startEditing(inv)}>Edit</button>
                <button onClick={() => removeInvestment(inv.id)}>Delete</button>

            </div>
            ))}
        </div>
    </div>
            

    {fireForm && (    
        <div className="form-container">
            <div className= "form-FIRE" >

                    <div className = "form-result">
                        <div className="summary-row">
                            <span className='label'>Age today: </span>
                            <span>{fireForm.age || ''}</span>
                        </div>
                        <div className="summary-row">
                            <span className='label'>Retirement age: </span> 
                            {fireForm.retireAge || ''}
                        </div>
                        <div className="summary-row">
                            <span className='label'>Retirement date: </span>
                            {fireForm.retireDate || ''}
                        </div>
                        <div className='summary-row'>
                            <span className='label'> Annual income deficit: </span>
                            {fireForm.currency} {formatCurrency(fireForm.requiredEarnings)}
                        </div>
                        <div className="summary-row">
                            <span className='label'>Years to grow: </span>
                            {fireForm.years? `${fireForm.years} years`: ''}
                        </div>

                    </div>

                    <div className = "form-result">
                        <span className='label'>Required investments at retirement:</span>
                        <br/>
                        <strong>{fireForm.currency} {formatCurrency(fireForm.fireNumber)}</strong>
                        <div className="extra-info">
                            <em>
                            Assumes a 4% withdrawal rate of 4% per year.<br/>
                            Assumes a 3% inflation rate per year to retirement.
                            </em>
                        </div>
                    </div>


                    <div className = "form-result">
                        <span className='label'>Investments value today: </span> 
                        <strong>{investmentsTodayConverted? `${fireForm.currency} ${formatCurrency(investmentsTodayConverted)}`:''}</strong>
                        
                        {Object.entries(investmentsToday).map(([currency, amount]) => (
                            <div key={currency}>
                                {currency} : {formatCurrency(amount)}
                            </div>
                        ))}
                    </div>
                
                    <div className = "form-result">
                        <span className='label'>Future Value at retirement:</span>
                        <strong>{investmentsFutureConverted? `${fireForm.currency} ${formatCurrency(investmentsFutureConverted)}`:''}</strong>
                       
                        {Object.entries(investmentsFuture).map(([currency, amount]) => (
                            <div key={currency}>
                                {currency} : {formatCurrency(amount)}
                            </div>
                        ))}
                    </div>
                    

                    <div className = "form-result">
                        {investmentsDeficit < 0 && (
                            <>
                                <span className='label'>Surplus at retirement:</span> 
                                <br/>
                               <strong> {investmentsDeficit? `${fireForm.currency} ${formatCurrency(Math.abs(investmentsDeficit))}`: ''} </strong>
                            </>
                            
                        )}

                        { investmentsDeficit >= 0 && investmentsDeficit !== '' && (
                            <>
                                <span className="label">Deficit at retirement:</span> 
                                <br/>
                                <strong>{investmentsDeficit? `${fireForm.currency} ${formatCurrency(investmentsDeficit)}` : ''}</strong>
                            </>
                            
                        )}
                    </div>

                    <div className="form-result">
                        <span className="label">Safe withdrawal per year:</span>
                        <strong>{safeWithdrawal? `${fireForm.currency} ${formatCurrency(safeWithdrawal)}`:''}</strong>
                        <div className="extra-info">
                            <em>
                                Assumes safe withdrawal of 4% of investments at retirement
                            </em>
                        </div>

                    </div>

            </div>
        </div>         
    )}

        
    </>
    
  )
}

export default RetirementCalculator;