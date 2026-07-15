from sqlalchemy.orm import Session
from backend.app.database import Base, engine, SessionLocal
from backend.app.models import (
    User, Operator, Pipeline, Refinery, Terminal, 
    CompressorStation, CityGateStation, ValveStation, ResearchPaper
)
from backend.app.auth import get_password_hash

def seed_db():
    # Recreate tables
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()
    try:
        print("Seeding OGIS V1 database...")

        # 1. Create Users
        admin_user = User(
            username="admin",
            hashed_password=get_password_hash("admin123"),
            role="admin"
        )
        editor_user = User(
            username="editor",
            hashed_password=get_password_hash("editor123"),
            role="editor"
        )
        viewer_user = User(
            username="viewer",
            hashed_password=get_password_hash("viewer123"),
            role="viewer"
        )
        db.add_all([admin_user, editor_user, viewer_user])

        # 2. Create Operators
        gail = Operator(
            name="GAIL (India) Limited",
            code="GAIL",
            overview="GAIL is India's leading natural gas company, handling processing, transmission, and marketing across the country. It owns and operates over 15,000 km of natural gas pipelines.",
            website="https://gailonline.com"
        )
        iocl = Operator(
            name="Indian Oil Corporation Limited",
            code="IndianOil",
            overview="IndianOil is the largest national oil company in India, covering the entire hydrocarbon value chain from refining and pipeline transportation to marketing and petrochemicals.",
            website="https://iocl.com"
        )
        bpcl = Operator(
            name="Bharat Petroleum Corporation Limited",
            code="BPCL",
            overview="BPCL is a major public sector oil and gas corporation, operating key refineries in Mumbai, Kochi, and Bina, with a widespread product distribution network.",
            website="https://bharatpetroleum.in"
        )
        hpcl = Operator(
            name="Hindustan Petroleum Corporation Limited",
            code="HPCL",
            overview="HPCL is a leading refining and marketing PSU. It operates a vast network of retail outlets and cross-country product pipelines.",
            website="https://hindustanpetroleum.com"
        )
        reliance = Operator(
            name="Reliance Industries Limited",
            code="Reliance",
            overview="Reliance operates the world's largest refining complex at Jamnagar, Gujarat, and is a major player in private sector retail and exploration.",
            website="https://www.ril.com"
        )
        ongc = Operator(
            name="Oil and Natural Gas Corporation",
            code="ONGC",
            overview="ONGC is India's largest crude oil and natural gas explorer and producer, contributing significantly to domestic hydrocarbon output.",
            website="https://ongcindia.com"
        )
        nayara = Operator(
            name="Nayara Energy",
            code="Nayara",
            overview="Nayara Energy operates the second-largest private refinery in India at Vadinar, Gujarat, along with a rapidly growing retail fuel network.",
            website="https://www.nayaraenergy.com"
        )
        cpcl = Operator(
            name="Chennai Petroleum Corporation Limited",
            code="CPCL",
            overview="CPCL (formerly MRL) is a group company of IOCL, operating refineries in South India, primarily in Chennai.",
            website="https://www.cpcl.co.in"
        )
        mrpl = Operator(
            name="Mangalore Refinery and Petrochemicals Limited",
            code="MRPL",
            overview="MRPL is a subsidiary of ONGC, operating a state-of-the-art refinery at Mangalore with high petrochemical integration.",
            website="https://www.mrpl.co.in"
        )
        hmel = Operator(
            name="HPCL-Mittal Energy Limited",
            code="HMEL",
            overview="HMEL is a joint venture between HPCL and Mittal Energy, operating the Guru Gobind Singh Refinery in Bathinda, Punjab.",
            website="https://www.hmel.in"
        )
        nrl = Operator(
            name="Numaligarh Refinery Limited",
            code="NRL",
            overview="NRL operates a strategic refinery in Numaligarh, Assam, key to the economic development of Northeast India.",
            website="https://www.nrl.co.in"
        )

        db.add_all([gail, iocl, bpcl, hpcl, reliance, ongc, nayara, cpcl, mrpl, hmel, nrl])
        db.commit()

        # Fetch IDs for linking
        gail_id = gail.id
        iocl_id = iocl.id
        bpcl_id = bpcl.id
        hpcl_id = hpcl.id
        reliance_id = reliance.id
        ongc_id = ongc.id
        nayara_id = nayara.id
        cpcl_id = cpcl.id
        mrpl_id = mrpl.id
        hmel_id = hmel.id
        nrl_id = nrl.id

        # 3. Seed Pipelines (20 MVP Pipelines)
        # Note: Coordinate paths represent schematic paths from Source to Destination centered on India.
        pipelines_data = [
            {
                "name": "HVJ (Hazira–Vijaipur–Jagdishpur)",
                "operator_id": gail_id,
                "product": "Natural Gas",
                "length": 4200.0,
                "diameter": "36 inches",
                "status": "Operational",
                "commission_year": 1987,
                "source": "Hazira",
                "destination": "Jagdishpur",
                "states": "Gujarat, MP, UP, Delhi",
                "description": "India's first cross-country gas pipeline. Transports natural gas to fertilizer and power plants in North and Central India.",
                "geometry": {"type": "LineString", "coordinates": [[72.64, 21.16], [73.18, 22.30], [77.25, 24.43], [81.63, 26.46], [77.20, 28.61]]}
            },
            {
                "name": "Jagdishpur–Haldia–Bokaro–Dhamra (Urja Ganga)",
                "operator_id": gail_id,
                "product": "Natural Gas",
                "length": 3313.0,
                "diameter": "30 inches",
                "status": "Operational",
                "commission_year": 2018,
                "source": "Jagdishpur",
                "destination": "Haldia/Dhamra",
                "states": "UP, Bihar, Jharkhand, Odisha, WB",
                "description": "Crucial gas grid for Eastern India, supplying gas to steel plants, city gas networks, and local industries.",
                "geometry": {"type": "LineString", "coordinates": [[81.63, 26.46], [84.90, 25.60], [86.15, 23.79], [86.97, 20.78], [88.08, 22.06]]}
            },
            {
                "name": "Salaya–Mathura Pipeline (SMPL)",
                "operator_id": iocl_id,
                "product": "Crude Oil",
                "length": 2663.0,
                "diameter": "28 inches",
                "status": "Operational",
                "commission_year": 1978,
                "source": "Salaya (Vadinar)",
                "destination": "Mathura & Panipat",
                "states": "Gujarat, Rajasthan, Haryana, UP",
                "description": "Transports crude oil from Salaya marine terminal to Koyali, Mathura, and Panipat refineries.",
                "geometry": {"type": "LineString", "coordinates": [[69.72, 22.36], [72.57, 23.02], [75.78, 26.91], [77.70, 27.40], [76.97, 29.39]]}
            },
            {
                "name": "Paradip–Haldia–Barauni Pipeline (PHBPL)",
                "operator_id": iocl_id,
                "product": "Crude Oil",
                "length": 1465.0,
                "diameter": "30 inches",
                "status": "Operational",
                "commission_year": 2002,
                "source": "Paradip",
                "destination": "Barauni/Haldia",
                "states": "Odisha, WB, Bihar",
                "description": "Transports imported crude oil from Paradip port to refineries at Haldia and Barauni.",
                "geometry": {"type": "LineString", "coordinates": [[86.67, 20.17], [88.08, 22.06], [86.03, 25.42]]}
            },
            {
                "name": "Paradip–Hyderabad Pipeline (PHPL)",
                "operator_id": iocl_id,
                "product": "Petroleum Products",
                "length": 1219.0,
                "diameter": "16 inches",
                "status": "Operational",
                "commission_year": 2020,
                "source": "Paradip",
                "destination": "Hyderabad",
                "states": "Odisha, Andhra Pradesh, Telangana",
                "description": "Transports refined products (Petrol, Diesel, Kerosene) from Paradip refinery to marketing terminals in Telangana.",
                "geometry": {"type": "LineString", "coordinates": [[86.67, 20.17], [83.29, 17.68], [80.43, 16.50], [78.48, 17.38]]}
            },
            {
                "name": "Paradip–Haldia–Barauni–Motihari LPG Pipeline",
                "operator_id": iocl_id,
                "product": "LPG",
                "length": 1710.0,
                "diameter": "12 inches",
                "status": "Operational",
                "commission_year": 2021,
                "source": "Paradip",
                "destination": "Motihari",
                "states": "Odisha, WB, Bihar",
                "description": "Feeds multiple LPG bottling plants across Odisha, West Bengal, and Bihar, replacing bullet trucks.",
                "geometry": {"type": "LineString", "coordinates": [[86.67, 20.17], [88.08, 22.06], [86.03, 25.42], [84.91, 26.65]]}
            },
            {
                "name": "Kochi–Koottanad–Bengaluru–Mangaluru",
                "operator_id": gail_id,
                "product": "Natural Gas",
                "length": 646.0,
                "diameter": "24 inches",
                "status": "Operational",
                "commission_year": 2020,
                "source": "Kochi LNG",
                "destination": "Bengaluru/Mangaluru",
                "states": "Kerala, Tamil Nadu, Karnataka",
                "description": "Transports gas from Kochi LNG terminal to commercial and industrial hubs in Kerala and Karnataka.",
                "geometry": {"type": "LineString", "coordinates": [[76.21, 9.97], [76.39, 10.79], [77.59, 12.97], [74.85, 12.99]]}
            },
            {
                "name": "Ennore–Tuticorin–Bengaluru (ETBPL)",
                "operator_id": iocl_id,
                "product": "Natural Gas",
                "length": 1094.0,
                "diameter": "24 inches",
                "status": "Operational",
                "commission_year": 2021,
                "source": "Ennore LNG",
                "destination": "Bengaluru",
                "states": "Tamil Nadu, Karnataka",
                "description": "LNG gas corridor feeding industrial clusters in southern India, CPCL refinery, and automotive zones.",
                "geometry": {"type": "LineString", "coordinates": [[80.32, 13.22], [78.69, 10.80], [78.13, 8.78], [77.59, 12.97]]}
            },
            {
                "name": "Mumbai–Nagpur–Jharsuguda Pipeline",
                "operator_id": gail_id,
                "product": "Natural Gas",
                "length": 1467.0,
                "diameter": "30 inches",
                "status": "Proposed",
                "commission_year": 2026,
                "source": "Mumbai",
                "destination": "Jharsuguda",
                "states": "Maharashtra, MP, Chhattisgarh, Odisha",
                "description": "Part of the National Gas Grid extension to link western gas grids to eastern grids.",
                "geometry": {"type": "LineString", "coordinates": [[72.87, 19.07], [79.08, 21.14], [81.63, 21.25], [84.03, 21.85]]}
            },
            {
                "name": "Dahej–Uran–Dabhol Pipeline",
                "operator_id": gail_id,
                "product": "Natural Gas",
                "length": 943.0,
                "diameter": "30 inches",
                "status": "Operational",
                "commission_year": 2007,
                "source": "Dahej LNG",
                "destination": "Dabhol",
                "states": "Gujarat, Maharashtra",
                "description": "Key industrial gas link from Dahej terminal to industrial hubs of Maharashtra.",
                "geometry": {"type": "LineString", "coordinates": [[72.54, 21.67], [72.95, 18.95], [73.16, 17.57]]}
            },
            {
                "name": "Dadri–Panipat Pipeline (DPPL)",
                "operator_id": iocl_id,
                "product": "Natural Gas",
                "length": 143.0,
                "diameter": "30 inches",
                "status": "Operational",
                "commission_year": 2010,
                "source": "Dadri",
                "destination": "Panipat",
                "states": "UP, Haryana",
                "description": "Feeds gas to the Panipat Refinery and local petrochemical complexes.",
                "geometry": {"type": "LineString", "coordinates": [[77.55, 28.56], [77.10, 28.61], [76.97, 29.39]]}
            },
            {
                "name": "Dahej–Koyali Pipeline (DKPL)",
                "operator_id": iocl_id,
                "product": "Natural Gas",
                "length": 106.0,
                "diameter": "30 inches",
                "status": "Operational",
                "commission_year": 2004,
                "source": "Dahej LNG",
                "destination": "Gujarat Refinery",
                "states": "Gujarat",
                "description": "Dedicated natural gas pipeline feeding the Gujarat/Koyali refinery.",
                "geometry": {"type": "LineString", "coordinates": [[72.54, 21.67], [73.13, 22.36]]}
            },
            {
                "name": "Srikakulam–Angul Pipeline",
                "operator_id": gail_id,
                "product": "Natural Gas",
                "length": 469.0,
                "diameter": "24 inches",
                "status": "Operational",
                "commission_year": 2022,
                "source": "Srikakulam",
                "destination": "Angul",
                "states": "AP, Odisha",
                "description": "Connects Andhra Pradesh coastal grids with inland industrial customers in Angul.",
                "geometry": {"type": "LineString", "coordinates": [[83.89, 18.31], [85.03, 20.85]]}
            },
            {
                "name": "Barauni–Guwahati Pipeline",
                "operator_id": gail_id,
                "product": "Natural Gas",
                "length": 727.0,
                "diameter": "24 inches",
                "status": "Operational",
                "commission_year": 2021,
                "source": "Barauni",
                "destination": "Guwahati",
                "states": "Bihar, Assam",
                "description": "Extends the National Gas Grid to North-Eastern states, feeding Guwahati industrial parks.",
                "geometry": {"type": "LineString", "coordinates": [[86.03, 25.42], [89.97, 26.17], [91.79, 26.17]]}
            },
            {
                "name": "Chennai–Trichy–Madurai Pipeline",
                "operator_id": iocl_id,
                "product": "Petroleum Products",
                "length": 683.0,
                "diameter": "12 inches",
                "status": "Operational",
                "commission_year": 2005,
                "source": "Chennai",
                "destination": "Madurai",
                "states": "Tamil Nadu",
                "description": "Transports white oil products from CPCL refinery in Chennai to southern Tamil Nadu markets.",
                "geometry": {"type": "LineString", "coordinates": [[80.29, 13.16], [78.69, 10.80], [78.11, 9.92]]}
            },
            {
                "name": "Paradip–Raipur–Ranchi Pipeline",
                "operator_id": iocl_id,
                "product": "Petroleum Products",
                "length": 1073.0,
                "diameter": "14 inches",
                "status": "Operational",
                "commission_year": 2016,
                "source": "Paradip",
                "destination": "Ranchi",
                "states": "Odisha, Chhattisgarh, Jharkhand",
                "description": "Vital pipeline feeding product storage caverns and marketing terminals in Central India.",
                "geometry": {"type": "LineString", "coordinates": [[86.67, 20.17], [81.63, 21.25], [85.31, 23.36]]}
            },
            {
                "name": "Koyali–Ahmednagar–Solapur Pipeline",
                "operator_id": iocl_id,
                "product": "Petroleum Products",
                "length": 752.0,
                "diameter": "12 inches",
                "status": "Operational",
                "commission_year": 2007,
                "source": "Koyali",
                "destination": "Solapur",
                "states": "Gujarat, Maharashtra",
                "description": "Connects Koyali refinery products to terminal points in Western Maharashtra.",
                "geometry": {"type": "LineString", "coordinates": [[73.13, 22.36], [74.90, 19.09], [75.90, 17.65]]}
            },
            {
                "name": "Mumbai–Manmad–Bijwasan Pipeline",
                "operator_id": bpcl_id,
                "product": "Petroleum Products",
                "length": 1392.0,
                "diameter": "18 inches",
                "status": "Operational",
                "commission_year": 2002,
                "source": "Mumbai Refinery",
                "destination": "Bijwasan",
                "states": "Maharashtra, MP, Rajasthan, Haryana, Delhi",
                "description": "BPCL's core product line feeding northern marketing points and Bijwasan depot (Delhi).",
                "geometry": {"type": "LineString", "coordinates": [[72.88, 19.01], [74.44, 20.25], [75.80, 22.71], [75.78, 26.91], [77.06, 28.53]]}
            },
            {
                "name": "Krishnapatnam–Hyderabad Pipeline",
                "operator_id": bpcl_id,
                "product": "Petroleum Products",
                "length": 455.0,
                "diameter": "14 inches",
                "status": "Operational",
                "commission_year": 2016,
                "source": "Krishnapatnam",
                "destination": "Hyderabad",
                "states": "Andhra Pradesh, Telangana",
                "description": "Transports products from Krishnapatnam port to core marketing depots in Hyderabad.",
                "geometry": {"type": "LineString", "coordinates": [[80.12, 14.25], [79.98, 15.50], [78.48, 17.38]]}
            },
            {
                "name": "Cochin–Coimbatore–Karur Pipeline",
                "operator_id": bpcl_id,
                "product": "Petroleum Products",
                "length": 293.0,
                "diameter": "12 inches",
                "status": "Operational",
                "commission_year": 2002,
                "source": "Kochi Refinery",
                "destination": "Karur",
                "states": "Kerala, Tamil Nadu",
                "description": "Transports product outputs from Kochi refinery directly to Coimbatore and Karur terminals.",
                "geometry": {"type": "LineString", "coordinates": [[76.36, 9.96], [76.96, 11.00], [78.07, 10.95]]}
            }
        ]

        for p_data in pipelines_data:
            p = Pipeline(
                name=p_data["name"],
                operator_id=p_data["operator_id"],
                product=p_data["product"],
                length=p_data["length"],
                diameter=p_data["diameter"],
                status=p_data["status"],
                commission_year=p_data["commission_year"],
                source=p_data["source"],
                destination=p_data["destination"],
                states=p_data["states"],
                description=p_data["description"],
                reference="Industry records",
                geometry=p_data["geometry"]
            )
            db.add(p)

        db.commit()

        # Fetch pipeline ids for CGS/CS link
        db_pipelines = db.query(Pipeline).all()
        pipe_map = {p.name: p.id for p in db_pipelines}

        # 4. Seed Refineries (19 Refineries)
        refineries_data = [
            {"name": "Panipat Refinery", "operator_id": iocl_id, "location": "Haryana", "capacity": 15.0, "products": "Petrol, Diesel, LPG, Petrochemicals", "coords": [76.97, 29.39]},
            {"name": "Mathura Refinery", "operator_id": iocl_id, "location": "Uttar Pradesh", "capacity": 8.0, "products": "Petrol, Diesel, LPG, ATF", "coords": [77.70, 27.40]},
            {"name": "Gujarat Refinery", "operator_id": iocl_id, "location": "Gujarat", "capacity": 13.7, "products": "Petrol, Diesel, LPG, Fuel Oils", "coords": [73.13, 22.36]},
            {"name": "Barauni Refinery", "operator_id": iocl_id, "location": "Bihar", "capacity": 6.0, "products": "Petrol, Diesel, LPG, Bitumen", "coords": [86.03, 25.42]},
            {"name": "Paradip Refinery", "operator_id": iocl_id, "location": "Odisha", "capacity": 15.0, "products": "Petrol, Diesel, LPG, ATF, Sulphur", "coords": [86.67, 20.17]},
            {"name": "Haldia Refinery", "operator_id": iocl_id, "location": "West Bengal", "capacity": 8.0, "products": "Petrol, Diesel, LPG, Lube Oil", "coords": [88.08, 22.06]},
            {"name": "Guwahati Refinery", "operator_id": iocl_id, "location": "Assam", "capacity": 1.0, "products": "Petrol, Diesel, LPG, Kerosene", "coords": [91.79, 26.17]},
            {"name": "Digboi Refinery", "operator_id": iocl_id, "location": "Assam", "capacity": 0.65, "products": "Petrol, Diesel, Wax, Lube Oil", "coords": [95.63, 27.38]},
            {"name": "Bongaigaon Refinery", "operator_id": iocl_id, "location": "Assam", "capacity": 2.35, "products": "Petrol, Diesel, LPG, Kerosene", "coords": [90.53, 26.50]},
            {"name": "Numaligarh Refinery", "operator_id": nrl_id, "location": "Assam", "capacity": 3.0, "products": "Petrol, Diesel, LPG, Wax", "coords": [93.73, 26.60]},
            {"name": "Kochi Refinery", "operator_id": bpcl_id, "location": "Kerala", "capacity": 15.5, "products": "Petrol, Diesel, LPG, ATF, Propylene", "coords": [76.36, 9.96]},
            {"name": "Chennai Refinery (CPCL)", "operator_id": cpcl_id, "location": "Tamil Nadu", "capacity": 10.5, "products": "Petrol, Diesel, LPG, ATF", "coords": [80.29, 13.16]},
            {"name": "Visakhapatnam Refinery", "operator_id": hpcl_id, "location": "Andhra Pradesh", "capacity": 8.3, "products": "Petrol, Diesel, LPG, Fuel Oil", "coords": [83.26, 17.69]},
            {"name": "Mumbai Refinery (HPCL)", "operator_id": hpcl_id, "location": "Maharashtra", "capacity": 9.5, "products": "Petrol, Diesel, LPG, Lubes", "coords": [72.89, 19.00]},
            {"name": "Mumbai Refinery (BPCL)", "operator_id": bpcl_id, "location": "Maharashtra", "capacity": 12.0, "products": "Petrol, Diesel, LPG, Lubes", "coords": [72.88, 19.01]},
            {"name": "Mangalore Refinery (MRPL)", "operator_id": mrpl_id, "location": "Karnataka", "capacity": 15.0, "products": "Petrol, Diesel, LPG, ATF, Polypropylene", "coords": [74.85, 12.99]},
            {"name": "Jamnagar Refinery (Reliance)", "operator_id": reliance_id, "location": "Gujarat", "capacity": 33.0, "products": "Petrol, Diesel, LPG, Propylene", "coords": [69.83, 22.35]},
            {"name": "Vadinar Refinery (Nayara)", "operator_id": nayara_id, "location": "Gujarat", "capacity": 20.0, "products": "Petrol, Diesel, LPG, ATF", "coords": [69.72, 22.36]},
            {"name": "Bathinda Refinery (HMEL)", "operator_id": hmel_id, "location": "Punjab", "capacity": 11.3, "products": "Petrol, Diesel, LPG, Polypropylene", "coords": [75.02, 30.12]}
        ]

        for r_data in refineries_data:
            ref = Refinery(
                name=r_data["name"],
                operator_id=r_data["operator_id"],
                location=r_data["location"],
                capacity=r_data["capacity"],
                products=r_data["products"],
                storage_capacity=r_data["capacity"] * 45, # approx storage estimate
                geometry={"type": "Point", "coordinates": r_data["coords"]},
                timeline=[{"year": 2005, "event": "Commissioned/Upgraded"}]
            )
            db.add(ref)

        # 5. Seed Terminals
        dahej_lng = Terminal(
            name="Dahej LNG Terminal",
            operator_id=gail_id,
            type="LNG Terminal",
            capacity=17.5,
            geometry={"type": "Point", "coordinates": [72.54, 21.67]}
        )
        kochi_lng = Terminal(
            name="Kochi LNG Terminal",
            operator_id=bpcl_id,
            type="LNG Terminal",
            capacity=5.0,
            geometry={"type": "Point", "coordinates": [76.21, 9.97]}
        )
        db.add_all([dahej_lng, kochi_lng])

        db.commit()
        print("OGIS V1 Database seeded successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
