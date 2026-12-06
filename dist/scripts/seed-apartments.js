"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const apartment_model_1 = __importDefault(require("../models/apartment.model"));
const user_model_1 = __importDefault(require("../models/user.model"));
// Sample apartment data with coordinates and amenities
const sampleApartments = [
    {
        title: "Modern 1K Apartment in Shibuya",
        description: "A cozy 1K apartment located in the heart of Shibuya, perfect for students and young professionals.",
        rent: 85000,
        deposit: 170000,
        keyMoney: 85000,
        maintenanceFee: 8000,
        size: 25,
        layout: "1K",
        furnished: true,
        visaFriendly: true,
        petFriendly: false,
        noGuarantor: true,
        isFeatured: true,
        location: "Shibuya, Tokyo, Japan",
        latitude: 35.6598,
        longitude: 139.7036,
        images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500"],
        amenities: [
            "Air Conditioning",
            "Heating",
            "Kitchen",
            "Balcony",
            "Elevator",
            "Security System",
            "Internet Ready",
            "Washing Machine"
        ],
        rentItems: [
            { information: "Rent", price: 85000 },
            { information: "Maintenance Fee", price: 8000 }
        ],
        initialCostItems: [
            { information: "Deposit", price: 170000 },
            { information: "Key Money", price: 85000 },
            { information: "Agency Fee", price: 85000 }
        ],
        company: "", // Will be set dynamically
        status: "active"
    },
    {
        title: "Spacious 2LDK in Shinjuku",
        description: "A beautiful 2LDK apartment in Shinjuku with great amenities and convenient access to multiple train lines.",
        rent: 120000,
        deposit: 240000,
        keyMoney: 120000,
        maintenanceFee: 10000,
        size: 45,
        layout: "2LDK",
        furnished: true,
        visaFriendly: true,
        petFriendly: true,
        noGuarantor: true,
        isFeatured: true,
        location: "Shinjuku, Tokyo, Japan",
        latitude: 35.6938,
        longitude: 139.7034,
        images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500"],
        amenities: [
            "Air Conditioning",
            "Heating",
            "Kitchen",
            "Balcony",
            "Garden",
            "Parking",
            "Elevator",
            "Security System",
            "Internet Ready",
            "Washing Machine",
            "Dishwasher",
            "Furnished"
        ],
        rentItems: [
            { information: "Rent", price: 120000 },
            { information: "Maintenance Fee", price: 10000 }
        ],
        initialCostItems: [
            { information: "Deposit", price: 240000 },
            { information: "Key Money", price: 120000 },
            { information: "Agency Fee", price: 120000 }
        ],
        company: "", // Will be set dynamically
        status: "active"
    },
    {
        title: "Cozy Studio in Harajuku",
        description: "A charming studio apartment in trendy Harajuku, perfect for fashion enthusiasts and creatives.",
        rent: 75000,
        deposit: 150000,
        keyMoney: 75000,
        maintenanceFee: 7000,
        size: 20,
        layout: "1R",
        furnished: true,
        visaFriendly: true,
        petFriendly: false,
        noGuarantor: true,
        isFeatured: false,
        location: "Harajuku, Tokyo, Japan",
        latitude: 35.6704,
        longitude: 139.7026,
        images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500"],
        amenities: [
            "Air Conditioning",
            "Heating",
            "Kitchen",
            "Balcony",
            "Security System",
            "Internet Ready",
            "Washing Machine",
            "Furnished",
            "Pet Friendly"
        ],
        rentItems: [
            { information: "Rent", price: 75000 },
            { information: "Maintenance Fee", price: 7000 }
        ],
        initialCostItems: [
            { information: "Deposit", price: 150000 },
            { information: "Key Money", price: 75000 },
            { information: "Agency Fee", price: 75000 }
        ],
        company: "", // Will be set dynamically
        status: "active"
    },
    {
        title: "Luxury 3LDK in Roppongi",
        description: "A luxurious 3LDK apartment in upscale Roppongi with stunning city views and premium amenities.",
        rent: 180000,
        deposit: 360000,
        keyMoney: 180000,
        maintenanceFee: 15000,
        size: 65,
        layout: "3LDK",
        furnished: true,
        visaFriendly: true,
        petFriendly: true,
        noGuarantor: true,
        isFeatured: true,
        location: "Roppongi, Tokyo, Japan",
        latitude: 35.6627,
        longitude: 139.7314,
        images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500"],
        amenities: [
            "Air Conditioning",
            "Heating",
            "Kitchen",
            "Balcony",
            "Garden",
            "Parking",
            "Elevator",
            "Security System",
            "Internet Ready",
            "Washing Machine",
            "Dishwasher",
            "Furnished",
            "Gym",
            "Swimming Pool",
            "Concierge Service"
        ],
        rentItems: [
            { information: "Rent", price: 180000 },
            { information: "Maintenance Fee", price: 15000 }
        ],
        initialCostItems: [
            { information: "Deposit", price: 360000 },
            { information: "Key Money", price: 180000 },
            { information: "Agency Fee", price: 180000 }
        ],
        company: "", // Will be set dynamically
        status: "active"
    },
    {
        title: "Elegant 1DK in Ginza",
        description: "An elegant 1DK apartment in prestigious Ginza, surrounded by luxury shopping and fine dining.",
        rent: 95000,
        deposit: 190000,
        keyMoney: 95000,
        maintenanceFee: 9000,
        size: 30,
        layout: "1DK",
        furnished: true,
        visaFriendly: true,
        petFriendly: false,
        noGuarantor: true,
        isFeatured: false,
        location: "Ginza, Tokyo, Japan",
        latitude: 35.6762,
        longitude: 139.7651,
        images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500"],
        amenities: [
            "Air Conditioning",
            "Heating",
            "Kitchen",
            "Balcony",
            "Elevator",
            "Security System",
            "Internet Ready",
            "Washing Machine",
            "Furnished",
            "Visa Friendly",
            "No Guarantor Required"
        ],
        rentItems: [
            { information: "Rent", price: 95000 },
            { information: "Maintenance Fee", price: 9000 }
        ],
        initialCostItems: [
            { information: "Deposit", price: 190000 },
            { information: "Key Money", price: 95000 },
            { information: "Agency Fee", price: 95000 }
        ],
        company: "", // Will be set dynamically
        status: "active"
    }
];
// Connect to MongoDB
mongoose_1.default.connect('mongodb://localhost:27017/sea-home-net', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});
function seedApartments() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // First, create a sample company/agent
            const existingCompany = yield user_model_1.default.findOne({ role: 'company' });
            let companyId;
            if (existingCompany) {
                companyId = existingCompany._id.toString();
                console.log('Using existing company:', existingCompany.name);
            }
            else {
                const company = new user_model_1.default({
                    name: 'SeaHome Real Estate Agency',
                    email: 'info@seahome.jp',
                    password: 'hashedpassword123', // In real app, this would be properly hashed
                    role: 'company',
                    phone: '+81-3-1234-5678',
                    isVerified: true
                });
                const savedCompany = yield company.save();
                companyId = savedCompany._id.toString();
                console.log('Created new company:', savedCompany.name);
            }
            // Update sample apartments with the real company ID
            const sampleApartmentsWithCompany = sampleApartments.map(apt => (Object.assign(Object.assign({}, apt), { company: companyId })));
            // Clear existing apartments
            yield apartment_model_1.default.deleteMany({});
            console.log('Cleared existing apartments');
            // Insert sample apartments
            const insertedApartments = yield apartment_model_1.default.insertMany(sampleApartmentsWithCompany);
            console.log(`Successfully inserted ${insertedApartments.length} apartments`);
            // Log the apartment IDs for reference
            insertedApartments.forEach(apt => {
                console.log(`${apt.title}: ${apt._id}`);
            });
            console.log('Seeding completed successfully!');
        }
        catch (error) {
            console.error('Error seeding apartments:', error);
        }
        finally {
            mongoose_1.default.connection.close();
        }
    });
}
seedApartments();
