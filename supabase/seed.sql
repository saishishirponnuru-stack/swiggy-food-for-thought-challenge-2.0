insert into public.campuses values('00000000-0000-4000-8000-000000000001','ANITS · fictional campus model','demo','Asia/Kolkata')on conflict do nothing;
insert into public.vendors(id,campus_id,name)values('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001','Campus Canteen')on conflict do nothing;
insert into public.stations(vendor_id,id,parallel,walk_in)values
('10000000-0000-4000-8000-000000000001','griddle',4,1),('10000000-0000-4000-8000-000000000001','hot',5,1),('10000000-0000-4000-8000-000000000001','drinks',4,1),('10000000-0000-4000-8000-000000000001','packing',4,1),('10000000-0000-4000-8000-000000000001','pickup',5,1)on conflict do nothing;
insert into public.menu_items(id,vendor_id,name,description,category,price,stock,station,minutes,image,sort)values
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Masala dosa','Crisp dosa, potato masala, chutney & sambar','Breakfast',4500,60,'griddle',4,'dosa',1),
('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Andhra veg meals','Rice, dal, seasonal curry, curd & pickle','Meals',7500,50,'hot',3,'meals',2),
('20000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','Idli & sambar','Three soft idlis with sambar and coconut chutney','Breakfast',3500,60,'hot',2,'idli',3),
('20000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000001','Veg fried rice','Wok-tossed rice, crunchy vegetables & spring onion','Meals',6000,40,'hot',5,'rice',4),
('20000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000001','Samosa pair','Two golden potato samosas, tangy chutney','Snacks',2500,45,'hot',2,'samosa',5),
('20000000-0000-4000-8000-000000000006','10000000-0000-4000-8000-000000000001','Ginger chai','A warm cup with ginger and cardamom','Drinks',1500,100,'drinks',1,'chai',6),
('20000000-0000-4000-8000-000000000007','10000000-0000-4000-8000-000000000001','Onion pesarattu','Green gram dosa with onion & ginger chutney','Breakfast',5000,35,'griddle',4,'pesarattu',7),
('20000000-0000-4000-8000-000000000008','10000000-0000-4000-8000-000000000001','Fresh lime soda','Lime, soda and a little campus refreshment','Drinks',2500,70,'drinks',1,'lime',8)on conflict do nothing;
