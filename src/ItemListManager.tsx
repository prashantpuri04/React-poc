import { useState } from 'react';


export const ItemListManager = () => {
    const [items, setItems] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState<string>('');

    const handleAddItem = ()=>{
        if(inputValue.trim() !== ''){
            setItems([...items, inputValue.trim()]);
            setInputValue('');
        }   
    };

    return (
        <div>
            <h1>Item List Manager</h1>
            <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder='Enter Text'
            />
            <button onClick={handleAddItem} >Add Item</button>
            <ul>
                {items.map((item, index) => (
                    <li key={index}>{item}</li>
                ))}
            </ul>
        </div>
    )
}