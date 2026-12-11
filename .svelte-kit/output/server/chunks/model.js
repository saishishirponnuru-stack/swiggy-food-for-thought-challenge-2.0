// src/lib/domain/model.ts
var money = (paise) => new Intl.NumberFormat("en-IN", {
	style: "currency",
	currency: "INR",
	minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
	maximumFractionDigits: 2
}).format(paise / 100);
var time = (date) => new Intl.DateTimeFormat("en-IN", {
	timeZone: "Asia/Kolkata",
	hour: "numeric",
	minute: "2-digit"
}).format(new Date(date));
var VENDOR = "10000000-0000-4000-8000-000000000001";
export { money as n, time as r, VENDOR as t };

//# sourceMappingURL=model.js.map