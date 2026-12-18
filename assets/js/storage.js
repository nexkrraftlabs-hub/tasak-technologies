/**
 * PestNova LocalStorage Data Management & Demo Seed
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  const DB_KEY = 'pestnova_demo_db';
  const DB_VERSION = '1.0.0';

  function formatDateISO(date) {
    const d = new Date(date);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function addDaysISO(baseDateStr, days) {
    const d = new Date(baseDateStr + 'T00:00:00');
    d.setDate(d.getDate() + Number(days || 0));
    return formatDateISO(d);
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createSeedData() {
    const today = formatDateISO(new Date());
    const yesterday = addDaysISO(today, -1);
    const tomorrow = addDaysISO(today, 1);
    const in3Days = addDaysISO(today, 3);
    const in7Days = addDaysISO(today, 7);
    const in15Days = addDaysISO(today, 15);
    const past10 = addDaysISO(today, -10);
    const past25 = addDaysISO(today, -25);
    const past40 = addDaysISO(today, -40);

    const plans = [
      {
        id: 'plan_starter',
        name: 'Starter',
        subtitle: 'Customer CRM',
        monthlyPrice: 499,
        yearlyPrice: 4790,
        active: true,
        popular: false,
        features: [
          'Customer management',
          'Service scheduling',
          'SMS reminder demo',
          'Warranty management',
          'Renewal tracking',
          'Basic reports'
        ]
      },
      {
        id: 'plan_pro',
        name: 'Business Pro',
        subtitle: 'Complete Operations & Telecalling',
        monthlyPrice: 999,
        yearlyPrice: 9590,
        active: true,
        popular: true,
        features: [
          'All Starter features',
          'Telecalling CRM',
          'Excel lead import',
          'Calling agent accounts',
          'Commission tracking',
          'Technician management',
          'Attendance & Location demo',
          'PDF reports',
          'Custom theme and branding'
        ]
      },
      {
        id: 'plan_enterprise',
        name: 'Enterprise',
        subtitle: 'Scale & Multi-Team Control',
        monthlyPrice: 1999,
        yearlyPrice: 19190,
        active: true,
        popular: false,
        features: [
          'All Business Pro features',
          'Advanced analytics',
          'Full feature access',
          'Advanced reporting',
          'Premium branding',
          'Priority support'
        ]
      }
    ];

    const offers = [
      {
        id: 'offer_launch20',
        title: 'Launch Offer — Save 20% on Business Pro',
        description: 'Limited-time introductory discount for pest control contractors upgrading to Business Pro.',
        discountPercent: 20,
        targetPlanId: 'plan_pro',
        startDate: addDaysISO(today, -15),
        endDate: addDaysISO(today, 45),
        bannerText: 'Launch Offer — Save 20% on Business Pro | Use Code LAUNCH20',
        couponCode: 'LAUNCH20',
        active: true
      }
    ];

    const contractors = [
      {
        id: 'ctr_1',
        name: 'Rajesh Verma',
        businessName: 'Lucknow Shield Pest Control',
        phone: '9839011223',
        email: 'contractor@pestnova.demo',
        username: 'contractor',
        password: 'password123',
        address: 'Sector 4, Gomti Nagar, Lucknow, UP 226010',
        gstNumber: '09AABCU9603R1ZM',
        planId: 'plan_pro',
        billingCycle: 'monthly',
        paymentStatus: 'Successful',
        approvalStatus: 'Approved',
        rejectionReason: '',
        registrationDate: addDaysISO(today, -90),
        subscriptionExpiry: addDaysISO(today, 180)
      },
      {
        id: 'ctr_2',
        name: 'Anil Mishra',
        businessName: 'Awadh SafeGuard Services',
        phone: '9415022334',
        email: 'anil@awadhsafeguard.in',
        username: 'anil_mishra',
        password: 'password123',
        address: 'B-12, Indira Nagar, Lucknow, UP 226016',
        gstNumber: '09AADCA4412K1Z8',
        planId: 'plan_enterprise',
        billingCycle: 'yearly',
        paymentStatus: 'Successful',
        approvalStatus: 'Approved',
        rejectionReason: '',
        registrationDate: addDaysISO(today, -65),
        subscriptionExpiry: addDaysISO(today, 300)
      },
      {
        id: 'ctr_3',
        name: 'Suresh Tiwari',
        businessName: 'Gomti Eco Pest Solutions',
        phone: '9918033445',
        email: 'suresh@gomtieco.in',
        username: 'suresh_t',
        password: 'password123',
        address: 'Hazratganj Main Market, Lucknow, UP 226001',
        gstNumber: '',
        planId: 'plan_starter',
        billingCycle: 'monthly',
        paymentStatus: 'Successful',
        approvalStatus: 'Pending Approval',
        rejectionReason: '',
        registrationDate: yesterday,
        subscriptionExpiry: addDaysISO(today, 30)
      },
      {
        id: 'ctr_4',
        name: 'Deepak Srivastava',
        businessName: 'NovaCare Pest Management',
        phone: '9794044556',
        email: 'deepak@novacarepest.in',
        username: 'deepak_s',
        password: 'password123',
        address: 'Aliganj Sector H, Lucknow, UP 226024',
        gstNumber: '09AAACN8821P1Z2',
        planId: 'plan_pro',
        billingCycle: 'monthly',
        paymentStatus: 'Pending',
        approvalStatus: 'Pending Approval',
        rejectionReason: '',
        registrationDate: today,
        subscriptionExpiry: addDaysISO(today, 30)
      },
      {
        id: 'ctr_5',
        name: 'Manoj Pandey',
        businessName: 'UP Termite & Pest Experts',
        phone: '9450055667',
        email: 'manoj@uptermite.in',
        username: 'manoj_p',
        password: 'password123',
        address: 'Mahanagar Extension, Lucknow, UP 226006',
        gstNumber: '09AAFCU2290L1Z5',
        planId: 'plan_starter',
        billingCycle: 'yearly',
        paymentStatus: 'Successful',
        approvalStatus: 'Suspended',
        rejectionReason: 'Demo account suspended for policy review.',
        registrationDate: addDaysISO(today, -120),
        subscriptionExpiry: addDaysISO(today, 12)
      }
    ];

    const agents = [
      {
        id: 'agt_1',
        fullName: 'Priya Sharma',
        username: 'agent',
        email: 'agent@pestnova.demo',
        phone: '9839100101',
        password: 'password123',
        commissionPercent: 10,
        status: 'Active',
        callsToday: 18
      },
      {
        id: 'agt_2',
        fullName: 'Rohit Singh',
        username: 'rohit_agent',
        email: 'rohit@pestnova.demo',
        phone: '9839100102',
        password: 'password123',
        commissionPercent: 12,
        status: 'Active',
        callsToday: 14
      },
      {
        id: 'agt_3',
        fullName: 'Neha Gupta',
        username: 'neha_agent',
        email: 'neha@pestnova.demo',
        phone: '9839100103',
        password: 'password123',
        commissionPercent: 8,
        status: 'Active',
        callsToday: 11
      }
    ];

    const technicians = [
      {
        id: 'tech_1',
        name: 'Vikram Yadav',
        username: 'tech',
        email: 'tech@pestnova.demo',
        phone: '9793200201',
        password: 'password123',
        assignedArea: 'Gomti Nagar & Chinhat',
        status: 'Active',
        todayAttendance: 'Present',
        currentStatus: 'On Site',
        lastLocationUpdate: `${today} 09:45 AM`,
        demoLat: 26.8505,
        demoLng: 81.0005,
        mapX: 68,
        mapY: 36
      },
      {
        id: 'tech_2',
        name: 'Amit Kumar',
        username: 'amit_tech',
        email: 'amit@pestnova.demo',
        phone: '9793200202',
        password: 'password123',
        assignedArea: 'Indira Nagar & Mahanagar',
        status: 'Active',
        todayAttendance: 'Present',
        currentStatus: 'In Transit',
        lastLocationUpdate: `${today} 10:10 AM`,
        demoLat: 26.8780,
        demoLng: 80.9850,
        mapX: 54,
        mapY: 22
      },
      {
        id: 'tech_3',
        name: 'Sandeep Chauhan',
        username: 'sandeep_tech',
        email: 'sandeep@pestnova.demo',
        phone: '9793200203',
        password: 'password123',
        assignedArea: 'Hazratganj & Aliganj',
        status: 'Active',
        todayAttendance: 'Late',
        currentStatus: 'Available',
        lastLocationUpdate: `${today} 09:55 AM`,
        demoLat: 26.8467,
        demoLng: 80.9462,
        mapX: 38,
        mapY: 48
      },
      {
        id: 'tech_4',
        name: 'Ramesh Rawat',
        username: 'ramesh_tech',
        email: 'ramesh@pestnova.demo',
        phone: '9793200204',
        password: 'password123',
        assignedArea: 'Ashiyana & Alambagh',
        status: 'Active',
        todayAttendance: 'Present',
        currentStatus: 'On Site',
        lastLocationUpdate: `${today} 10:02 AM`,
        demoLat: 26.7980,
        demoLng: 80.9020,
        mapX: 25,
        mapY: 74
      },
      {
        id: 'tech_5',
        name: 'Karan Verma',
        username: 'karan_tech',
        email: 'karan@pestnova.demo',
        phone: '9793200205',
        password: 'password123',
        assignedArea: 'Rajajipuram & Jankipuram',
        status: 'Active',
        todayAttendance: 'Absent',
        currentStatus: 'Offline',
        lastLocationUpdate: `${yesterday} 06:15 PM`,
        demoLat: 26.8420,
        demoLng: 80.8790,
        mapX: 16,
        mapY: 44
      }
    ];

    const serviceTypes = [
      'Termite Control',
      'Cockroach Control',
      'Bedbug Control',
      'Mosquito Control',
      'Rodent Control',
      'General Pest Control'
    ];

    const sampleCustomersRaw = [
      ['Alok Rastogi', '9839112201', '4/120 Vibhav Khand, Gomti Nagar, Lucknow', 4500, true, 18, 'Termite Control', past25, 30, 4, '12 Months', 'Priya Sharma', 'Justdial', 'Pre-construction drill treatment'],
      ['Meera Saxena', '9415112202', 'B-42 Sector C, Mahanagar, Lucknow', 1800, true, 18, 'Cockroach Control', past10, 30, 4, '6 Months', 'Rohit Singh', 'Google Ads', 'Kitchen gel + spray'],
      ['Harish Chandra', '9918112203', '14/88 Indira Nagar, Lucknow', 3200, true, 18, 'Bedbug Control', today, 15, 3, '6 Months', 'Priya Sharma', 'Walk-in', '2BHK full mattress treatment'],
      ['Sunita Agarwal', '9794112204', '221 Kapoorthala, Aliganj, Lucknow', 2400, false, 0, 'General Pest Control', tomorrow, 45, 4, '12 Months', 'Neha Gupta', 'Referral', 'Annual residential package'],
      ['Vivek Malhotra', '9450112205', '3/19 Vishal Khand, Gomti Nagar, Lucknow', 5800, true, 18, 'Termite Control', past40, 30, 4, '24 Months', 'Priya Sharma', 'Website', 'Duplex villa perimeter barrier'],
      ['Pooja Tripathi', '9839112206', 'H-18 Ashiyana Colony, Lucknow', 1500, true, 18, 'Mosquito Control', today, 30, 4, '3 Months', 'Rohit Singh', 'Facebook', 'Lawn fogging + larvicide'],
      ['Nitin Kapoor', '9415112207', '78 Hazratganj, Near Saharaganj, Lucknow', 4200, true, 18, 'Rodent Control', in3Days, 30, 4, '12 Months', 'Neha Gupta', 'Corporate', 'Retail showroom bait stations'],
      ['Kavita Joshi', '9918112208', 'C-90 Jankipuram Extension, Lucknow', 2100, false, 0, 'Cockroach Control', past10, 30, 4, '6 Months', 'Priya Sharma', 'Justdial', 'Follow-up gel application'],
      ['Arjun Khanna', '9794112209', '5/45 Vikrant Khand, Gomti Nagar, Lucknow', 6500, true, 18, 'Termite Control', past25, 60, 4, '36 Months', 'Rohit Singh', 'Architect Ref', '3-year warranty contract'],
      ['Ritu Bhargava', '9450112210', '12 Rajajipuram E-Block, Lucknow', 1600, false, 0, 'Bedbug Control', tomorrow, 15, 2, '3 Months', 'Neha Gupta', 'Google Maps', 'Guest room treatment'],
      ['Sanjay Dubey', '9839112211', '88 Vikas Nagar Sector 2, Lucknow', 2800, true, 18, 'General Pest Control', in7Days, 45, 4, '12 Months', 'Priya Sharma', 'Telecalling', 'Quarterly AMC'],
      ['Ananya Tiwari', '9415112212', '2/77 Vinay Khand, Gomti Nagar, Lucknow', 1950, true, 18, 'Cockroach Control', today, 30, 4, '6 Months', 'Rohit Singh', 'Referral', 'Modular kitchen care'],
      ['Prashant Shukla', '9918112213', 'F-24 Chinhat Industrial Area, Lucknow', 7500, true, 18, 'Rodent Control', past40, 30, 4, '12 Months', 'Priya Sharma', 'B2B Outreach', 'Warehouse pest audit'],
      ['Shalini Verma', '9794112214', '310 Butler Palace Colony, Lucknow', 3600, true, 18, 'Termite Control', in15Days, 45, 4, '12 Months', 'Neha Gupta', 'Website', 'Wooden wardrobe injection'],
      ['Gaurav Chaturvedi', '9450112215', '19 Alambagh Nahariya, Lucknow', 1400, false, 0, 'Mosquito Control', past10, 30, 3, '3 Months', 'Rohit Singh', 'Justdial', 'Evening thermal fogging'],
      ['Rekha Dixit', '9839112216', '6/112 Viram Khand, Gomti Nagar, Lucknow', 2500, true, 18, 'General Pest Control', tomorrow, 30, 4, '12 Months', 'Priya Sharma', 'Referral', 'Complete 3BHK spray'],
      ['Mohit Tandon', '9415112217', '45 Lalbagh, Hazratganj, Lucknow', 3100, true, 18, 'Cockroach Control', past25, 30, 4, '12 Months', 'Neha Gupta', 'Corporate', 'Cafe kitchen AMC'],
      ['Swati Kulkarni', '9918112218', 'D-102 Eldeco Udyan, Lucknow', 4800, true, 18, 'Termite Control', today, 45, 4, '24 Months', 'Priya Sharma', 'Google Ads', 'Ground floor anti-termite'],
      ['Devendra Pratap', '9794112219', '27 Munshi Pulia, Indira Nagar, Lucknow', 2200, false, 0, 'Bedbug Control', in3Days, 15, 3, '6 Months', 'Rohit Singh', 'Telecalling', 'Hostel rooms batch 1'],
      ['Nandini Awasthi', '9450112220', '1/88 Patrakar Puram, Gomti Nagar, Lucknow', 2900, true, 18, 'General Pest Control', past40, 30, 4, '12 Months', 'Neha Gupta', 'Website', 'Renewal due soon']
    ];

    const customers = sampleCustomersRaw.map((c, idx) => {
      const [name, phone, address, amount, gstApplicable, gstPercent, serviceType, firstDate, interval, visits, warranty, agentName, reference, remark] = c;
      const d1 = firstDate;
      const d2 = visits >= 2 ? addDaysISO(d1, interval) : '';
      const d3 = visits >= 3 ? addDaysISO(d2, interval) : '';
      const d4 = visits >= 4 ? addDaysISO(d3, interval) : '';
      const rate = gstApplicable ? (gstPercent || 18) : 0;
      const taxable = gstApplicable ? Math.round((amount / (1 + rate / 100)) * 100) / 100 : amount;
      const gstAmount = gstApplicable ? Math.round((amount - taxable) * 100) / 100 : 0;
      const nonGstAmount = gstApplicable ? 0 : amount;

      return {
        id: `cust_${idx + 1}`,
        name,
        phone,
        address,
        amount,
        gstInclusive: true,
        gstApplicable,
        gstPercent: rate,
        taxableAmount: taxable,
        gstAmount,
        nonGstAmount,
        serviceType,
        firstServiceDate: d1,
        secondServiceDate: d2,
        thirdServiceDate: d3,
        fourthServiceDate: d4,
        serviceInterval: interval,
        totalVisits: visits,
        warrantyPeriod: warranty,
        agentName,
        reference,
        remark,
        status: idx === 19 || idx === 4 ? 'Renewal Due' : 'Active',
        createdAt: addDaysISO(d1, -2),
        smsHistory: [
          {
            id: `sms_${idx + 1}_1`,
            type: 'Welcome SMS',
            message: `Welcome ${name}! Your ${serviceType} with Lucknow Shield Pest Control is scheduled for ${d1}.`,
            sentAt: `${addDaysISO(d1, -1)} 11:00 AM`
          }
        ]
      };
    });

    const serviceVisits = [
      { id: 'sv_1', customerId: 'cust_3', customerName: 'Harish Chandra', phone: '9918112203', address: '14/88 Indira Nagar, Lucknow', serviceType: 'Bedbug Control', date: today, time: '10:00 AM', visitNumber: 1, technicianId: 'tech_2', technicianName: 'Amit Kumar', status: 'Pending', remark: 'First visit scheduled' },
      { id: 'sv_2', customerId: 'cust_6', customerName: 'Pooja Tripathi', phone: '9839112206', address: 'H-18 Ashiyana Colony, Lucknow', serviceType: 'Mosquito Control', date: today, time: '11:30 AM', visitNumber: 1, technicianId: 'tech_4', technicianName: 'Ramesh Rawat', status: 'Upcoming', remark: 'Carry fogging machine' },
      { id: 'sv_3', customerId: 'cust_12', customerName: 'Ananya Tiwari', phone: '9415112212', address: '2/77 Vinay Khand, Gomti Nagar, Lucknow', serviceType: 'Cockroach Control', date: today, time: '02:00 PM', visitNumber: 1, technicianId: 'tech_1', technicianName: 'Vikram Yadav', status: 'Upcoming', remark: 'Gel + odorless spray' },
      { id: 'sv_4', customerId: 'cust_18', customerName: 'Swati Kulkarni', phone: '9918112218', address: 'D-102 Eldeco Udyan, Lucknow', serviceType: 'Termite Control', date: today, time: '04:00 PM', visitNumber: 1, technicianId: 'tech_4', technicianName: 'Ramesh Rawat', status: 'Completed', remark: 'Completed and signed' },
      { id: 'sv_5', customerId: 'cust_4', customerName: 'Sunita Agarwal', phone: '9794112204', address: '221 Kapoorthala, Aliganj, Lucknow', serviceType: 'General Pest Control', date: tomorrow, time: '10:30 AM', visitNumber: 1, technicianId: 'tech_3', technicianName: 'Sandeep Chauhan', status: 'Upcoming', remark: 'Morning slot preferred' },
      { id: 'sv_6', customerId: 'cust_10', customerName: 'Ritu Bhargava', phone: '9450112210', address: '12 Rajajipuram E-Block, Lucknow', serviceType: 'Bedbug Control', date: tomorrow, time: '01:00 PM', visitNumber: 1, technicianId: 'tech_5', technicianName: 'Karan Verma', status: 'Upcoming', remark: '2 bedrooms' },
      { id: 'sv_7', customerId: 'cust_16', customerName: 'Rekha Dixit', phone: '9839112216', address: '6/112 Viram Khand, Gomti Nagar, Lucknow', serviceType: 'General Pest Control', date: tomorrow, time: '03:30 PM', visitNumber: 1, technicianId: 'tech_1', technicianName: 'Vikram Yadav', status: 'Upcoming', remark: 'Full flat' },
      { id: 'sv_8', customerId: 'cust_7', customerName: 'Nitin Kapoor', phone: '9415112207', address: '78 Hazratganj, Lucknow', serviceType: 'Rodent Control', date: in3Days, time: '11:00 AM', visitNumber: 1, technicianId: 'tech_3', technicianName: 'Sandeep Chauhan', status: 'Upcoming', remark: 'Showroom inspection' },
      { id: 'sv_9', customerId: 'cust_19', customerName: 'Devendra Pratap', phone: '9794112219', address: '27 Munshi Pulia, Indira Nagar, Lucknow', serviceType: 'Bedbug Control', date: in3Days, time: '02:30 PM', visitNumber: 1, technicianId: 'tech_2', technicianName: 'Amit Kumar', status: 'Upcoming', remark: 'Hostel wing A' },
      { id: 'sv_10', customerId: 'cust_1', customerName: 'Alok Rastogi', phone: '9839112201', address: '4/120 Vibhav Khand, Gomti Nagar, Lucknow', serviceType: 'Termite Control', date: past25, time: '10:00 AM', visitNumber: 1, technicianId: 'tech_1', technicianName: 'Vikram Yadav', status: 'Completed', remark: 'Drilling completed' },
      { id: 'sv_11', customerId: 'cust_1', customerName: 'Alok Rastogi', phone: '9839112201', address: '4/120 Vibhav Khand, Gomti Nagar, Lucknow', serviceType: 'Termite Control', date: addDaysISO(past25, 30), time: '10:00 AM', visitNumber: 2, technicianId: 'tech_1', technicianName: 'Vikram Yadav', status: 'Upcoming', remark: '2nd inspection' },
      { id: 'sv_12', customerId: 'cust_2', customerName: 'Meera Saxena', phone: '9415112202', address: 'B-42 Sector C, Mahanagar, Lucknow', serviceType: 'Cockroach Control', date: past10, time: '12:00 PM', visitNumber: 1, technicianId: 'tech_2', technicianName: 'Amit Kumar', status: 'Completed', remark: 'Customer satisfied' },
      { id: 'sv_13', customerId: 'cust_5', customerName: 'Vivek Malhotra', phone: '9450112205', address: '3/19 Vishal Khand, Gomti Nagar, Lucknow', serviceType: 'Termite Control', date: past40, time: '09:30 AM', visitNumber: 1, technicianId: 'tech_1', technicianName: 'Vikram Yadav', status: 'Completed', remark: 'Barrier applied' },
      { id: 'sv_14', customerId: 'cust_8', customerName: 'Kavita Joshi', phone: '9918112208', address: 'C-90 Jankipuram Extension, Lucknow', serviceType: 'Cockroach Control', date: yesterday, time: '04:00 PM', visitNumber: 1, technicianId: 'tech_5', technicianName: 'Karan Verma', status: 'Cancelled', remark: 'Customer out of town' },
      { id: 'sv_15', customerId: 'cust_11', customerName: 'Sanjay Dubey', phone: '9839112211', address: '88 Vikas Nagar Sector 2, Lucknow', serviceType: 'General Pest Control', date: in7Days, time: '11:00 AM', visitNumber: 1, technicianId: 'tech_3', technicianName: 'Sandeep Chauhan', status: 'Upcoming', remark: 'Quarterly visit' }
    ];

    const leadNames = [
      'Aakash Verma', 'Bhavna Nigam', 'Chetan Mehrotra', 'Divya Khandelwal', 'Eshan Rizvi',
      'Farhan Siddiqui', 'Garima Bajpai', 'Himanshu Pant', 'Ishita Roy', 'Jitendra Saini',
      'Komal Chawla', 'Lokesh Pathak', 'Madhuri Dixit', 'Nikhil Bansal', 'Omkar Nath',
      'Pallavi Kashyap', 'Qasim Ali', 'Rashmi Sinha', 'Siddharth Jain', 'Tanvi Mishra',
      'Uday Shankar', 'Vandana Seth', 'Wasim Akram', 'Yashwant Rao', 'Zoya Khan',
      'Abhishek Shukla', 'Brijesh Tiwari', 'Charu Lata', 'Dinesh Yadav', 'Ekta Kapoor'
    ];
    const localities = [
      'Gomti Nagar, Lucknow', 'Indira Nagar, Lucknow', 'Hazratganj, Lucknow',
      'Aliganj, Lucknow', 'Mahanagar, Lucknow', 'Ashiyana, Lucknow',
      'Vikas Nagar, Lucknow', 'Jankipuram, Lucknow', 'Rajajipuram, Lucknow', 'Chinhat, Lucknow'
    ];
    const leadStatuses = ['New', 'Calling', 'Interested', 'Follow-up', 'Not Interested', 'New', 'Interested', 'Follow-up'];

    const leads = leadNames.map((name, i) => {
      const agent = agents[i % agents.length];
      const status = leadStatuses[i % leadStatuses.length];
      const followDate = i < 4 ? yesterday : (i < 10 ? today : addDaysISO(today, (i % 5) + 1));
      return {
        id: `lead_${i + 1}`,
        name,
        address: `${10 + i * 3} ${localities[i % localities.length]}`,
        number: `98395${String(10000 + i * 137).slice(0, 5)}`,
        remark: i % 3 === 0 ? 'Asked for termite inspection quote' : (i % 2 === 0 ? '2BHK cockroach treatment inquiry' : 'Call back in evening'),
        assignedAgentId: agent.id,
        assignedAgentName: agent.fullName,
        followUpDate: status === 'Not Interested' ? '' : followDate,
        status,
        createdAt: addDaysISO(today, -(i % 7)),
        callHistory: [
          { date: yesterday, note: 'Initial outreach call made', outcome: status }
        ]
      };
    });

    const convertedLeads = [
      {
        id: 'conv_1',
        leadName: 'Alok Rastogi',
        phone: '9839112201',
        serviceType: 'Termite Control',
        amount: 4500,
        agentId: 'agt_1',
        agentName: 'Priya Sharma',
        convertedAt: past25
      },
      {
        id: 'conv_2',
        leadName: 'Meera Saxena',
        phone: '9415112202',
        serviceType: 'Cockroach Control',
        amount: 1800,
        agentId: 'agt_2',
        agentName: 'Rohit Singh',
        convertedAt: past10
      }
    ];

    const commissions = [
      { id: 'comm_1', customerId: 'cust_1', customerName: 'Alok Rastogi', agentId: 'agt_1', agentName: 'Priya Sharma', serviceAmount: 4500, rate: 10, amount: 450, status: 'Paid', date: past25 },
      { id: 'comm_2', customerId: 'cust_2', customerName: 'Meera Saxena', agentId: 'agt_2', agentName: 'Rohit Singh', serviceAmount: 1800, rate: 12, amount: 216, status: 'Earned', date: past10 },
      { id: 'comm_3', customerId: 'cust_3', customerName: 'Harish Chandra', agentId: 'agt_1', agentName: 'Priya Sharma', serviceAmount: 3200, rate: 10, amount: 320, status: 'Pending', date: today },
      { id: 'comm_4', customerId: 'cust_4', customerName: 'Sunita Agarwal', agentId: 'agt_3', agentName: 'Neha Gupta', serviceAmount: 2400, rate: 8, amount: 192, status: 'Earned', date: yesterday }
    ];

    const attendance = [
      { id: 'att_1', technicianId: 'tech_1', technicianName: 'Vikram Yadav', date: today, checkIn: '09:05 AM', checkOut: '', status: 'Present', location: 'Gomti Nagar (Demo)', workingHours: 'In Progress' },
      { id: 'att_2', technicianId: 'tech_2', technicianName: 'Amit Kumar', date: today, checkIn: '09:12 AM', checkOut: '', status: 'Present', location: 'Indira Nagar (Demo)', workingHours: 'In Progress' },
      { id: 'att_3', technicianId: 'tech_3', technicianName: 'Sandeep Chauhan', date: today, checkIn: '09:50 AM', checkOut: '', status: 'Late', location: 'Hazratganj (Demo)', workingHours: 'In Progress' },
      { id: 'att_4', technicianId: 'tech_4', technicianName: 'Ramesh Rawat', date: today, checkIn: '08:58 AM', checkOut: '', status: 'Present', location: 'Ashiyana (Demo)', workingHours: 'In Progress' },
      { id: 'att_5', technicianId: 'tech_5', technicianName: 'Karan Verma', date: today, checkIn: '-', checkOut: '-', status: 'Absent', location: '-', workingHours: '0h 0m' },
      { id: 'att_6', technicianId: 'tech_1', technicianName: 'Vikram Yadav', date: yesterday, checkIn: '09:00 AM', checkOut: '06:15 PM', status: 'Present', location: 'Gomti Nagar (Demo)', workingHours: '9h 15m' },
      { id: 'att_7', technicianId: 'tech_2', technicianName: 'Amit Kumar', date: yesterday, checkIn: '09:10 AM', checkOut: '06:00 PM', status: 'Present', location: 'Indira Nagar (Demo)', workingHours: '8h 50m' }
    ];

    const notifications = [
      { id: 'notif_1', type: 'Upcoming service', title: '4 Services Scheduled Today', message: 'Harish Chandra, Pooja Tripathi, Ananya Tiwari & Swati Kulkarni have visits today.', audience: 'contractor', read: false, createdAt: `${today} 08:30 AM` },
      { id: 'notif_2', type: 'Lead follow-up', title: 'Overdue Follow-ups (4)', message: '4 telecalling leads have overdue follow-up dates.', audience: 'contractor', read: false, createdAt: `${today} 09:00 AM` },
      { id: 'notif_3', type: 'Service completed', title: 'Service Completed — Swati Kulkarni', message: 'Ramesh Rawat marked Termite Control visit as Completed.', audience: 'contractor', read: false, createdAt: `${today} 10:15 AM` },
      { id: 'notif_4', type: 'Renewal due', title: '2 Annual Contracts Due for Renewal', message: 'Vivek Malhotra and Nandini Awasthi contracts are due for renewal.', audience: 'contractor', read: true, createdAt: `${yesterday} 05:00 PM` },
      { id: 'notif_5', type: 'Technician attendance', title: 'Sandeep Chauhan Checked In Late', message: 'Checked in at 09:50 AM from Hazratganj (Demo).', audience: 'contractor', read: true, createdAt: `${today} 09:50 AM` },
      { id: 'notif_6', type: 'New customer', title: 'New Customer Added — Harish Chandra', message: 'Bedbug Control contract (₹3,200) created.', audience: 'contractor', read: true, createdAt: `${yesterday} 02:30 PM` },
      { id: 'notif_7', type: 'New contractor registration', title: 'New Contractor Pending Approval', message: 'Deepak Srivastava (NovaCare Pest Management) registered on Business Pro.', audience: 'superadmin', read: false, createdAt: `${today} 09:20 AM` },
      { id: 'notif_8', type: 'New contractor registration', title: 'Approval Required — Gomti Eco Pest', message: 'Suresh Tiwari completed Starter plan payment.', audience: 'superadmin', read: false, createdAt: `${yesterday} 04:10 PM` },
      { id: 'notif_9', type: 'Subscription expiry', title: 'Subscription Expiring Soon', message: 'UP Termite & Pest Experts plan expires in 12 days.', audience: 'superadmin', read: true, createdAt: `${yesterday} 11:00 AM` },
      { id: 'notif_10', type: 'Contractor approved', title: 'Account Approved', message: 'Lucknow Shield Pest Control is active on Business Pro.', audience: 'contractor', read: true, createdAt: `${past10} 10:00 AM` }
    ];

    const payments = [
      { id: 'pay_1', orderId: 'ORD-PN-9012', txnId: 'DEMO_RZP_882101', contractorName: 'Rajesh Verma', businessName: 'Lucknow Shield Pest Control', planName: 'Business Pro', amount: 999, method: 'UPI (Demo)', status: 'Successful', date: addDaysISO(today, -30) },
      { id: 'pay_2', orderId: 'ORD-PN-9045', txnId: 'DEMO_RZP_882145', contractorName: 'Anil Mishra', businessName: 'Awadh SafeGuard Services', planName: 'Enterprise', amount: 19190, method: 'Card (Demo)', status: 'Successful', date: addDaysISO(today, -65) },
      { id: 'pay_3', orderId: 'ORD-PN-9088', txnId: 'DEMO_RZP_882199', contractorName: 'Suresh Tiwari', businessName: 'Gomti Eco Pest Solutions', planName: 'Starter', amount: 499, method: 'NetBanking (Demo)', status: 'Successful', date: yesterday },
      { id: 'pay_4', orderId: 'ORD-PN-9102', txnId: 'DEMO_RZP_882210', contractorName: 'Deepak Srivastava', businessName: 'NovaCare Pest Management', planName: 'Business Pro', amount: 799, method: 'UPI (Demo)', status: 'Pending', date: today }
    ];

    const smsTemplates = {
      welcome: 'Welcome {customer_name}! Thank you for choosing {business_name} for {service_type}. Your 1st service is scheduled on {service_date}. Support: {phone}.',
      second: 'Reminder from {business_name}: Hi {customer_name}, your 2nd {service_type} visit is scheduled on {service_date}. Call {phone} to reschedule.',
      third: 'Reminder from {business_name}: Hi {customer_name}, your 3rd {service_type} visit is scheduled on {service_date}. Call {phone} for assistance.',
      fourth: 'Reminder from {business_name}: Hi {customer_name}, your 4th {service_type} visit is scheduled on {service_date}. Call {phone} for support.',
      renewal: 'Renewal Alert from {business_name}: Hi {customer_name}, your {service_type} warranty/AMC is due for renewal on {service_date}. Call {phone} to renew.'
    };

    const settings = {
      theme: 'green',
      primaryColor: '#16845B',
      sidebarColor: '#0D4D39',
      buttonColor: '#16845B',
      accentColor: '#16845B',
      branding: {
        businessName: 'Lucknow Shield Pest Control',
        phone: '9839011223',
        email: 'contractor@pestnova.demo',
        address: 'Sector 4, Gomti Nagar, Lucknow, UP 226010',
        logoDataUrl: ''
      },
      notificationsEnabled: true,
      smsDemoEnabled: true
    };

    const cms = {
      heroBadge: 'Smart Pest Control Business Management',
      heroHeadline: 'Run Your Pest Control Business Smarter.',
      heroDescription: 'Manage customers, service schedules, telecalling agents, technicians, and renewals from one powerful platform.',
      heroCtaPrimary: 'Start Free Demo',
      heroCtaSecondary: 'Explore Features',
      aboutTitle: 'Built Exclusively for Modern Pest Management Teams',
      aboutDescription: 'Developed by Tasak Technologies, PestNova replaces messy spreadsheets and missed follow-ups with a unified operating system for pest control contractors across India.',
      contactEmail: 'hello@tasaktechnologies.com',
      contactPhone: '+91 98390 11223',
      contactAddress: 'Tasak Technologies, Gomti Nagar, Lucknow, Uttar Pradesh',
      testimonials: [
        { name: 'Rajesh Verma', company: 'Lucknow Shield Pest Control', quote: 'Our 4-visit termite schedules and renewal reminders are now 100% automated. Renewals grew by 34% in 3 months.' },
        { name: 'Anil Mishra', company: 'Awadh SafeGuard Services', quote: 'Excel lead import and automatic agent commission tracking saved our office 12 hours every single week.' },
        { name: 'Vikramaditya Singh', company: 'Varanasi EcoCare', quote: 'Technicians love the mobile app preview for attendance check-in and daily job cards.' }
      ],
      faqs: [
        { q: 'Is this a live backend or a frontend demo?', a: 'This is a complete interactive frontend demo powered by JavaScript and LocalStorage. SMS, OTP, Razorpay checkout, and GPS tracking are simulated in demo mode.' },
        { q: 'Can I edit subscription prices and promotional offers?', a: 'Yes! Log in to the Super Admin Demo panel to edit plans, prices, active offers, and even public website CMS text.' },
        { q: 'How does automatic service date calculation work?', a: 'When adding a customer, enter the 1st service date, interval in days, and visit count (up to 4). PestNova calculates all dates automatically and lets you edit any date manually.' },
        { q: 'How do I reset the demo data?', a: 'Click "Reset Demo Data" inside Contractor Settings or Super Admin Settings at any time to restore the initial sample dataset.' }
      ]
    };

    return {
      version: DB_VERSION,
      contractors,
      plans,
      offers,
      agents,
      technicians,
      customers,
      serviceVisits,
      leads,
      convertedLeads,
      commissions,
      attendance,
      notifications,
      payments,
      smsTemplates,
      settings,
      cms,
      serviceTypes
    };
  }

  function getData() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        const seed = createSeedData();
        localStorage.setItem(DB_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== DB_VERSION) {
        const seed = createSeedData();
        localStorage.setItem(DB_KEY, JSON.stringify(seed));
        return seed;
      }
      return parsed;
    } catch (e) {
      console.error('PestNova Storage read error:', e);
      return createSeedData();
    }
  }

  function setData(data) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('PestNova Storage write error:', e);
      return false;
    }
  }

  function addRecord(collection, record) {
    const db = getData();
    if (!Array.isArray(db[collection])) db[collection] = [];
    const item = Object.assign({ id: generateId(collection.slice(0, 4)) }, record);
    db[collection].unshift(item);
    setData(db);
    return item;
  }

  function updateRecord(collection, id, updates) {
    const db = getData();
    if (!Array.isArray(db[collection])) return null;
    const idx = db[collection].findIndex(item => item.id === id);
    if (idx === -1) return null;
    db[collection][idx] = Object.assign({}, db[collection][idx], updates);
    setData(db);
    return db[collection][idx];
  }

  function deleteRecord(collection, id) {
    const db = getData();
    if (!Array.isArray(db[collection])) return false;
    const initialLen = db[collection].length;
    db[collection] = db[collection].filter(item => item.id !== id);
    if (db[collection].length !== initialLen) {
      setData(db);
      return true;
    }
    return false;
  }

  function resetDemoData() {
    const seed = createSeedData();
    setData(seed);
    return seed;
  }

  window.PestStorage = {
    getData,
    setData,
    addRecord,
    updateRecord,
    deleteRecord,
    resetDemoData,
    generateId,
    formatDateISO,
    addDaysISO
  };
})(window);
