import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; 
import { getCategoryIconComponent, capitalize } from "@/lib/utils";
import { Thermometer, Droplets, Package, Calendar, Warehouse, ShoppingBag, FlaskConical, AlertTriangle, CheckCircle } from "lucide-react";

// --- UPDATED OPTIONS ---
const Categories = ["Fruit", "Vegetable", "Dairy", "Meat", "Grains"]; 
const StorageTypes = ["Fridge", "Pantry", "Frozen"];
const PackagingOptions = ["Vacuum Sealed", "Opened"];

// --- Reusable Input Component ---
const FormInputField = ({ label, value, onChange, icon: Icon, type = "text", placeholder }) => (
    <div className="space-y-1">
        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Icon className="h-4 w-4" />
            {label}
        </label>
        <Input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="bg-background/50 border-primary/20"
        />
    </div>
);

export default function ShelfLifeAnalytics() {
    const [formData, setFormData] = useState({
        category: "",
        storage_type: "",
        temperature: "",
        humidity: "",
        days_since_purchase: "",
        packaging_type: "",
    });
    const [prediction, setPrediction] = useState(null);
    const [isPredicting, setIsPredicting] = useState(false);
    const [error, setError] = useState(null);

    const handleInputChange = (field) => (value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // --- PREDICTION FUNCTION WITH FLASK API CALL ---
    const handlePrediction = async () => {
        setError(null);
        setPrediction(null);
        
        // Simple client-side validation
        const requiredFields = ['category', 'storage_type', 'temperature', 'humidity', 'days_since_purchase', 'packaging_type'];
        const isValid = requiredFields.every(field => formData[field] !== "" && formData[field] !== null);

        if (!isValid) {
            setError("Please fill in all required fields to predict spoilage.");
            return;
        }

        setIsPredicting(true);

        // Prepare data for the API (convert strings to numbers)
        const payload = {
            ...formData,
            temperature: parseFloat(formData.temperature),
            humidity: parseFloat(formData.humidity),
            days_since_purchase: parseInt(formData.days_since_purchase, 10),
        };

        try {
            const response = await fetch('/api/predict-spoilage', { // <--- FLASK ENDPOINT
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `Prediction failed with status: ${response.status}`);
            }

            // Assume Flask returns a JSON object like { prediction: "Spoiled" }
            const data = await response.json();
            
            setPrediction(data.prediction); 

        } catch (err) {
            console.error("Prediction API Error:", err);
            setError(`Prediction error: ${err.message}`);
        } finally {
            setIsPredicting(false);
        }
    };


    return (
        <div className="space-y-6">
            {/* ... (Header and Hero Section remain the same) ... */}

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FlaskConical className="h-6 w-6 text-primary" /> Spoilage Prediction
                    </CardTitle>
                    <CardDescription>
                        Enter the item's current attributes to estimate its spoilage risk.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                    
                    {/* Input Fields Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Category (Select) */}
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Package className="h-4 w-4" /> Category
                            </label>
                            <Select onValueChange={handleInputChange('category')} value={formData.category}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Item Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Categories.map(cat => (
                                        <SelectItem key={cat} value={cat.toLowerCase()}>{cat}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        
                        {/* Storage Type (Select) */}
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Warehouse className="h-4 w-4" /> Storage Type
                            </label>
                            <Select onValueChange={handleInputChange('storage_type')} value={formData.storage_type}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Storage Environment" />
                                </SelectTrigger>
                                <SelectContent>
                                    {StorageTypes.map(type => (
                                        <SelectItem key={type} value={type.toLowerCase()}>{type}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Temperature & Humidity (Number Inputs) */}
                        <FormInputField 
                            label="Temperature (°C)" 
                            value={formData.temperature} 
                            onChange={handleInputChange('temperature')} 
                            icon={Thermometer} 
                            type="number"
                            placeholder="e.g., 5"
                        />
                        <FormInputField 
                            label="Humidity (%)" 
                            value={formData.humidity} 
                            onChange={handleInputChange('humidity')} 
                            icon={Droplets} 
                            type="number"
                            placeholder="e.g., 75"
                        />
                        
                        {/* Days Since Purchase & Packaging Type (Select) */}
                        <FormInputField 
                            label="Days Since Purchase" 
                            value={formData.days_since_purchase} 
                            onChange={handleInputChange('days_since_purchase')} 
                            icon={Calendar} 
                            type="number"
                            placeholder="e.g., 3"
                        />

                         <div className="space-y-1">
                            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <ShoppingBag className="h-4 w-4" /> Packaging Status
                            </label>
                            <Select onValueChange={handleInputChange('packaging_type')} value={formData.packaging_type}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Packaging Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    {PackagingOptions.map(option => (
                                        <SelectItem key={option} value={option.toLowerCase().replace(' ', '_')}>{option}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Prediction Button */}
                    <Button 
                        onClick={handlePrediction} 
                        disabled={isPredicting}
                        className="w-full text-lg py-6"
                    >
                        {isPredicting ? (
                            <span className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Analyzing...
                            </span>
                        ) : (
                            "Predict Spoilage"
                        )}
                    </Button>

                    {/* API Error Display */}
                    {error && (
                        <div className="p-3 rounded-lg bg-red-900/50 text-red-400 font-medium text-center mt-4">
                            {error}
                        </div>
                    )}

                    {/* Prediction Result Display */}
                    {prediction && (
                        <div className={`p-4 rounded-lg text-white font-semibold text-center mt-4 ${prediction.toLowerCase() === 'spoiled' ? 'bg-red-600' : 'bg-green-600'}`}>
                            {prediction.toLowerCase() === 'spoiled' ? (
                                <span className="flex items-center justify-center gap-2">
                                    <AlertTriangle className="h-5 w-5" />
                                    Prediction: **High Risk of Spoilage!**
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    <CheckCircle className="h-5 w-5" />
                                    Prediction: **Item is Likely OK.**
                                </span>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}