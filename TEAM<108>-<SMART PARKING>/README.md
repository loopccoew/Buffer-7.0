/*
=============================================================================
  SMARTPARK CAMPUS - Parking Management System
  Backend in C++ | 3 Portals: Display | Admin | User
  DSA Concepts: Hash Map, Min-Heap, Queue, Linked List
=============================================================================
  Features:
  - Display Portal  : Floor-wise available/unavailable slot view
  - Admin Portal    : Manage floors, sq ft, slots by vehicle type
  - User Portal     : Park/exit, slot selection, search, history/log
  - Sensor System   : Detects wrong parking -> Rs 100 fine
  - Vehicle Types   : 2-Wheeler | 4-Wheeler | 6-Seater
=============================================================================
*/

#include <iostream>
#include <string>
#include <vector>
#include <unordered_map>
#include <queue>
#include <deque>
#include <algorithm>
#include <ctime>
#include <iomanip>
#include <sstream>
#include <limits>
#include <set>

using namespace std;

// ─────────────────────────────────────────────────────────────
//  UTILITY FUNCTIONS
// ─────────────────────────────────────────────────────────────

string getCurrentTime() {
    time_t now = time(nullptr);
    char buf[20];
    strftime(buf, sizeof(buf), "%Y-%m-%d %H:%M:%S", localtime(&now));
    return string(buf);
}

void clearScreen() {
    #ifdef _WIN32
        system("cls");
    #else
        system("clear");
    #endif
}

void printLine(char ch = '-', int len = 60) {
    cout << string(len, ch) << "\n";
}

void printHeader(const string& title) {
    clearScreen();
    printLine('=', 60);
    cout << "  SMARTPARK CAMPUS  |  " << title << "\n";
    printLine('=', 60);
    cout << "\n";
}

void pressEnter() {
    cout << "\n  Press ENTER to continue...";
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
    cin.get();
}

void showError(const string& msg) {
    cout << "\n  [ERROR] " << msg << "\n";
}

void showSuccess(const string& msg) {
    cout << "\n  [OK] " << msg << "\n";
}

void showWarning(const string& msg) {
    cout << "\n  [WARN] " << msg << "\n";
}

string vehicleTypeToString(int t) {
    if (t == 1) return "2-Wheeler";
    if (t == 2) return "4-Wheeler";
    if (t == 3) return "6-Seater";
    return "Unknown";
}

int stringToVehicleType(const string& s) {
    if (s == "2-Wheeler" || s == "2" || s == "2wheeler") return 1;
    if (s == "4-Wheeler" || s == "4" || s == "4wheeler") return 2;
    if (s == "6-Seater"  || s == "6" || s == "6seater")  return 3;
    return -1;
}

// ─────────────────────────────────────────────────────────────
//  DATA STRUCTURES
// ─────────────────────────────────────────────────────────────

// A single parking slot
struct Slot {
    int    slotId;
    int    floorNo;
    int    vehicleType;   // 1=2W, 2=4W, 3=6S
    bool   isOccupied;
    string parkedVehicle; // vehicle number if occupied
    bool   sensorTriggered; // sensor detected wrong parking

    Slot() : slotId(0), floorNo(0), vehicleType(0),
             isOccupied(false), sensorTriggered(false) {}

    Slot(int id, int floor, int vtype)
        : slotId(id), floorNo(floor), vehicleType(vtype),
          isOccupied(false), sensorTriggered(false) {}
};

// A floor with metadata
struct Floor {
    int    floorNo;
    double sqftArea;
    int    slotCount2W;   // slots for 2-wheelers
    int    slotCount4W;   // slots for 4-wheelers
    int    slotCount6S;   // slots for 6-seaters
    vector<Slot> slots;

    Floor() : floorNo(0), sqftArea(0), slotCount2W(0),
              slotCount4W(0), slotCount6S(0) {}
};

// Log entry (DSA: stored in a deque for O(1) push front/back)
struct LogEntry {
    string action;      // "PARK" or "EXIT" or "FINE"
    string vehicleNo;
    int    floorNo;
    int    slotId;
    string timestamp;
    double fine;        // 0 if no fine

    LogEntry(string a, string v, int f, int s, double fi = 0.0)
        : action(a), vehicleNo(v), floorNo(f), slotId(s),
          timestamp(getCurrentTime()), fine(fi) {}
};

// Active parking record
struct ParkRecord {
    string vehicleNo;
    string vehicleType;
    int    floorNo;
    int    slotId;
    string entryTime;

    ParkRecord() {}
    ParkRecord(string vn, string vt, int f, int s)
        : vehicleNo(vn), vehicleType(vt), floorNo(f), slotId(s),
          entryTime(getCurrentTime()) {}
};

// ─────────────────────────────────────────────────────────────
//  CORE PARKING SYSTEM (DSA layer)
// ─────────────────────────────────────────────────────────────

class ParkingSystem {
public:
    // DSA: unordered_map (hash map) for O(1) floor lookup
    unordered_map<int, Floor> floors;

    // DSA: hash map for O(1) vehicle search
    unordered_map<string, ParkRecord> activeVehicles;

    // DSA: deque as log (efficient push_front, push_back)
    deque<LogEntry> activityLog;

    // DSA: min-heap per (floor, vehicleType) for nearest free slot
    // key = floorNo * 10 + vehicleType
    unordered_map<int, priority_queue<int, vector<int>, greater<int>>> availableSlots;

    // Fine ledger: vehicle -> total fine
    unordered_map<string, double> fines;

    // Global slot ID counter
    int nextSlotId = 1;

    // ── Admin: Add / Update a floor ──────────────────────────
    void addOrUpdateFloor(int floorNo, double sqft,
                          int count2W, int count4W, int count6S)
    {
        Floor& f = floors[floorNo];
        bool isNew = (f.floorNo == 0);

        f.floorNo    = floorNo;
        f.sqftArea   = sqft;
        f.slotCount2W = count2W;
        f.slotCount4W = count4W;
        f.slotCount6S = count6S;

        // Rebuild slots only if new (don't disturb occupied ones)
        if (isNew) {
            f.slots.clear();
            auto addSlots = [&](int count, int vtype) {
                for (int i = 0; i < count; i++) {
                    Slot s(nextSlotId++, floorNo, vtype);
                    f.slots.push_back(s);
                    int key = floorNo * 10 + vtype;
                    availableSlots[key].push(s.slotId);
                }
            };
            addSlots(count2W, 1);
            addSlots(count4W, 2);
            addSlots(count6S, 3);
        }
    }

    // ── User: Park a vehicle ─────────────────────────────────
    // Returns: 0=success, 1=already parked, 2=no slot, 3=type mismatch
    int parkVehicle(const string& vehicleNo, int vehicleType,
                    int floorNo, int chosenSlotId)
    {
        if (activeVehicles.count(vehicleNo)) return 1;
        if (!floors.count(floorNo))          return 2;

        Floor& fl = floors[floorNo];
        // Find the chosen slot
        Slot* targetSlot = nullptr;
        for (auto& s : fl.slots) {
            if (s.slotId == chosenSlotId) {
                targetSlot = &s;
                break;
            }
        }
        if (!targetSlot)              return 2;
        if (targetSlot->isOccupied)   return 2;
        if (targetSlot->vehicleType != vehicleType) return 3;

        // Mark occupied
        targetSlot->isOccupied    = true;
        targetSlot->parkedVehicle = vehicleNo;

        // Remove from min-heap (lazy deletion - check on retrieval)
        // Store active record
        ParkRecord rec(vehicleNo, vehicleTypeToString(vehicleType),
                       floorNo, chosenSlotId);
        activeVehicles[vehicleNo] = rec;

        // Log
        activityLog.push_front(LogEntry("PARK", vehicleNo, floorNo, chosenSlotId));
        return 0;
    }

    // ── Sensor: Detect wrong parking ─────────────────────────
    // Returns fine amount (0 if correct)
    double sensorCheck(int floorNo, int slotId, int actualVehicleType) {
        if (!floors.count(floorNo)) return 0;
        Floor& fl = floors[floorNo];
        for (auto& s : fl.slots) {
            if (s.slotId == slotId && s.isOccupied) {
                if (s.vehicleType != actualVehicleType) {
                    s.sensorTriggered = true;
                    string vno = s.parkedVehicle;
                    fines[vno] += 100.0;
                    activityLog.push_front(
                        LogEntry("FINE", vno, floorNo, slotId, 100.0));
                    return 100.0;
                }
                s.sensorTriggered = false;
                return 0.0;
            }
        }
        return 0.0;
    }

    // ── User: Exit a vehicle ─────────────────────────────────
    // Returns: 0=success, 1=not found
    int exitVehicle(const string& vehicleNo) {
        if (!activeVehicles.count(vehicleNo)) return 1;
        ParkRecord& rec = activeVehicles[vehicleNo];

        Floor& fl = floors[rec.floorNo];
        for (auto& s : fl.slots) {
            if (s.slotId == rec.slotId) {
                s.isOccupied     = false;
                s.parkedVehicle  = "";
                s.sensorTriggered = false;

                int key = rec.floorNo * 10 +
                          stringToVehicleType(rec.vehicleType);
                availableSlots[key].push(s.slotId);
                break;
            }
        }
        activityLog.push_front(
            LogEntry("EXIT", vehicleNo, rec.floorNo, rec.slotId));
        activeVehicles.erase(vehicleNo);
        return 0;
    }

    // ── User: Search vehicle ──────────────────────────────────
    // Returns nullptr if not found
    const ParkRecord* searchVehicle(const string& vehicleNo) const {
        auto it = activeVehicles.find(vehicleNo);
        if (it == activeVehicles.end()) return nullptr;
        return &it->second;
    }

    // ── Get available slots for a floor+type ─────────────────
    vector<int> getAvailableSlotIds(int floorNo, int vehicleType) {
        vector<int> result;
        if (!floors.count(floorNo)) return result;
        const Floor& fl = floors.at(floorNo);
        for (const auto& s : fl.slots) {
            if (s.vehicleType == vehicleType && !s.isOccupied)
                result.push_back(s.slotId);
        }
        sort(result.begin(), result.end());
        return result;
    }

    // ── Statistics helpers ────────────────────────────────────
    int countFree(const Floor& f, int vtype) const {
        int cnt = 0;
        for (const auto& s : f.slots)
            if (s.vehicleType == vtype && !s.isOccupied) cnt++;
        return cnt;
    }

    int countTotal(const Floor& f, int vtype) const {
        int cnt = 0;
        for (const auto& s : f.slots)
            if (s.vehicleType == vtype) cnt++;
        return cnt;
    }
};

// ─────────────────────────────────────────────────────────────
//  DISPLAY PORTAL
// ─────────────────────────────────────────────────────────────

void displayPortal(ParkingSystem& ps) {
    while (true) {
        printHeader("DISPLAY PORTAL  [Public View]");

        if (ps.floors.empty()) {
            cout << "  No floors configured yet. Ask admin to set up floors.\n";
            pressEnter();
            return;
        }

        // Collect floors sorted
        vector<int> floorNos;
        for (auto& [k, v] : ps.floors) floorNos.push_back(k);
        sort(floorNos.begin(), floorNos.end());

        cout << "  REAL-TIME PARKING AVAILABILITY\n\n";

        for (int fn : floorNos) {
            const Floor& fl = ps.floors[fn];
            cout << "  ┌─ FLOOR " << fn
                 << "  [" << fl.sqftArea << " sq.ft] "
                 << string(30, '-') << "\n";

            // Vehicle type rows
            struct VT { int type; string label; string icon; };
            vector<VT> vtypes = {
                {1, "2-Wheeler ", " [2W] "},
                {2, "4-Wheeler ", " [4W] "},
                {3, "6-Seater  ", " [6S] "}
            };

            for (auto& vt : vtypes) {
                int total = ps.countTotal(fl, vt.type);
                if (total == 0) continue;
                int free  = ps.countFree(fl, vt.type);
                int occup = total - free;
                double pct = (total > 0) ? (occup * 100.0 / total) : 0;

                // Build slot visual
                string bar = "";
                for (const auto& s : fl.slots) {
                    if (s.vehicleType != vt.type) continue;
                    bar += s.isOccupied ? "[X]" : "[ ]";
                }

                cout << "  │  " << vt.icon << vt.label
                     << "  Free: " << setw(3) << free
                     << " / " << setw(3) << total
                     << "  (" << fixed << setprecision(0) << pct << "% full)\n";
                cout << "  │   " << bar << "\n";
            }
            cout << "  +" << string(55, '-') << "\n\n";
        }

        cout << "  LEGEND:  [ ] = Available    [X] = Occupied\n";
        printLine();
        cout << "  [0] Back to main menu\n";

        int ch;
        cout << "\n  Choice: ";
        cin >> ch;
        if (ch == 0) return;
    }
}

// ─────────────────────────────────────────────────────────────
//  ADMIN PORTAL
// ─────────────────────────────────────────────────────────────

void adminAddFloor(ParkingSystem& ps) {
    printHeader("ADMIN PORTAL  |  Add / Update Floor");

    int floorNo;
    double sqft;
    int c2w, c4w, c6s;

    cout << "  Floor number        : ";  cin >> floorNo;
    cout << "  Area (sq.ft)        : ";  cin >> sqft;
    cout << "  Slots for 2-Wheelers: ";  cin >> c2w;
    cout << "  Slots for 4-Wheelers: ";  cin >> c4w;
    cout << "  Slots for 6-Seaters : ";  cin >> c6s;

    ps.addOrUpdateFloor(floorNo, sqft, c2w, c4w, c6s);

    cout << "\n  Floor " << floorNo << " configured:\n";
    cout << "    Area    : " << sqft << " sq.ft\n";
    cout << "    2-W     : " << c2w << " slots\n";
    cout << "    4-W     : " << c4w << " slots\n";
    cout << "    6-S     : " << c6s << " slots\n";
    showSuccess("Floor saved successfully.");
    pressEnter();
}

void adminViewFloors(ParkingSystem& ps) {
    printHeader("ADMIN PORTAL  |  Floor Overview");

    if (ps.floors.empty()) {
        cout << "  No floors configured.\n";
        pressEnter();
        return;
    }

    vector<int> fns;
    for (auto& [k, v] : ps.floors) fns.push_back(k);
    sort(fns.begin(), fns.end());

    cout << left
         << setw(8)  << "Floor"
         << setw(14) << "Area(sqft)"
         << setw(10) << "2W Slots"
         << setw(10) << "4W Slots"
         << setw(10) << "6S Slots"
         << setw(10) << "Total"
         << "\n";
    printLine();

    for (int fn : fns) {
        const Floor& f = ps.floors[fn];
        int total = f.slots.size();
        cout << left
             << setw(8)  << fn
             << setw(14) << f.sqftArea
             << setw(10) << f.slotCount2W
             << setw(10) << f.slotCount4W
             << setw(10) << f.slotCount6S
             << setw(10) << total
             << "\n";
    }

    printLine();
    cout << "\n  Fine ledger:\n";
    if (ps.fines.empty()) {
        cout << "  No fines issued.\n";
    } else {
        for (auto& [vno, amt] : ps.fines)
            cout << "    " << vno << "  ->  Rs " << amt << "\n";
    }
    pressEnter();
}

void adminSensorSim(ParkingSystem& ps) {
    printHeader("ADMIN PORTAL  |  Simulate Sensor Check");

    cout << "  (Sensors check if vehicle type matches the slot type)\n\n";
    int floorNo, slotId, actualType;
    cout << "  Floor number   : "; cin >> floorNo;
    cout << "  Slot ID        : "; cin >> slotId;
    cout << "  Detected type (1=2W, 2=4W, 3=6S): "; cin >> actualType;

    double fine = ps.sensorCheck(floorNo, slotId, actualType);
    if (fine > 0) {
        showWarning("SENSOR ALERT: Wrong vehicle type detected in slot " +
                    to_string(slotId) + "!");
        cout << "  Fine of Rs " << fine << " has been issued.\n";
    } else {
        showSuccess("Sensor check passed. Correct vehicle type in slot.");
    }
    pressEnter();
}

void adminPortal(ParkingSystem& ps) {
    const string ADMIN_PASS = "admin123";
    printHeader("ADMIN PORTAL  |  Login");
    cout << "  Password: ";
    string pass;
    cin >> pass;
    if (pass != ADMIN_PASS) {
        showError("Incorrect password!");
        pressEnter();
        return;
    }

    while (true) {
        printHeader("ADMIN PORTAL");
        cout << "  [1] Add / Update Floor\n";
        cout << "  [2] View All Floors & Stats\n";
        cout << "  [3] Simulate Sensor Check (fine system)\n";
        cout << "  [4] View Activity Log\n";
        cout << "  [0] Back to main menu\n";
        printLine();
        cout << "  Choice: ";

        int ch;
        cin >> ch;

        switch (ch) {
            case 1: adminAddFloor(ps);   break;
            case 2: adminViewFloors(ps); break;
            case 3: adminSensorSim(ps);  break;
            case 4: {
                printHeader("ADMIN PORTAL  |  Activity Log");
                if (ps.activityLog.empty()) {
                    cout << "  No activity recorded yet.\n";
                } else {
                    cout << left
                         << setw(8)  << "Action"
                         << setw(16) << "Vehicle No"
                         << setw(8)  << "Floor"
                         << setw(8)  << "Slot"
                         << setw(22) << "Time"
                         << setw(10) << "Fine(Rs)"
                         << "\n";
                    printLine();
                    for (const auto& log : ps.activityLog) {
                        cout << left
                             << setw(8)  << log.action
                             << setw(16) << log.vehicleNo
                             << setw(8)  << log.floorNo
                             << setw(8)  << log.slotId
                             << setw(22) << log.timestamp
                             << setw(10) << (log.fine > 0 ? to_string((int)log.fine) : "-")
                             << "\n";
                    }
                }
                pressEnter();
                break;
            }
            case 0: return;
            default: showError("Invalid choice."); pressEnter();
        }
    }
}

// ─────────────────────────────────────────────────────────────
//  USER PORTAL
// ─────────────────────────────────────────────────────────────

void userParkVehicle(ParkingSystem& ps) {
    printHeader("USER PORTAL  |  Park Vehicle");

    if (ps.floors.empty()) {
        showError("No floors available. Contact admin.");
        pressEnter();
        return;
    }

    string vehicleNo;
    int vtype;

    cout << "  Vehicle number       : "; cin >> vehicleNo;
    for (auto& c : vehicleNo) c = toupper(c);

    if (ps.activeVehicles.count(vehicleNo)) {
        showError("Vehicle " + vehicleNo + " is already parked!");
        pressEnter();
        return;
    }

    cout << "  Vehicle type\n";
    cout << "    [1] 2-Wheeler\n";
    cout << "    [2] 4-Wheeler\n";
    cout << "    [3] 6-Seater\n";
    cout << "  Choice: "; cin >> vtype;
    if (vtype < 1 || vtype > 3) {
        showError("Invalid vehicle type.");
        pressEnter();
        return;
    }

    // Show floors with available slots for this type
    vector<int> fns;
    for (auto& [k, v] : ps.floors) fns.push_back(k);
    sort(fns.begin(), fns.end());

    cout << "\n  Available floors for " << vehicleTypeToString(vtype) << ":\n";
    bool anyAvail = false;
    for (int fn : fns) {
        int free = ps.countFree(ps.floors[fn], vtype);
        if (free > 0) {
            cout << "    Floor " << fn << "  ->  " << free << " slot(s) free\n";
            anyAvail = true;
        }
    }

    if (!anyAvail) {
        showError("No slots available for " + vehicleTypeToString(vtype) + ".");
        pressEnter();
        return;
    }

    int floorNo;
    cout << "\n  Enter floor number: "; cin >> floorNo;

    vector<int> avail = ps.getAvailableSlotIds(floorNo, vtype);
    if (avail.empty()) {
        showError("No available slots on Floor " + to_string(floorNo) +
                  " for " + vehicleTypeToString(vtype));
        pressEnter();
        return;
    }

    cout << "\n  Available slot IDs on Floor " << floorNo << ": ";
    for (int sid : avail) cout << sid << " ";
    cout << "\n\n  Choose a slot ID: ";
    int chosenSlot;
    cin >> chosenSlot;

    int result = ps.parkVehicle(vehicleNo, vtype, floorNo, chosenSlot);

    switch (result) {
        case 0:
            showSuccess("Vehicle " + vehicleNo + " parked at Slot " +
                        to_string(chosenSlot) + " on Floor " + to_string(floorNo));
            cout << "\n  NOTE: A sensor at your slot will verify your vehicle type.\n";
            cout << "  Parking the wrong vehicle type incurs a Rs 100 fine!\n";
            break;
        case 1: showError("Vehicle already parked in the system!"); break;
        case 2: showError("Slot not available or does not exist.");  break;
        case 3: showError("Vehicle type does not match slot type. Choose correct slot!"); break;
    }
    pressEnter();
}

void userExitVehicle(ParkingSystem& ps) {
    printHeader("USER PORTAL  |  Exit Vehicle");

    string vehicleNo;
    cout << "  Enter vehicle number: "; cin >> vehicleNo;
    for (auto& c : vehicleNo) c = toupper(c);

    // Check pending fine
    if (ps.fines.count(vehicleNo) && ps.fines[vehicleNo] > 0) {
        showWarning("Pending fine of Rs " + to_string((int)ps.fines[vehicleNo]) +
                    " on vehicle " + vehicleNo);
        cout << "  Fine must be paid before exit.\n";
        cout << "  Pay fine? (y/n): ";
        char ch; cin >> ch;
        if (ch == 'y' || ch == 'Y') {
            cout << "  Fine of Rs " << ps.fines[vehicleNo] << " collected.\n";
            ps.fines[vehicleNo] = 0;
        } else {
            cout << "  Exit blocked. Please pay fine at the counter.\n";
            pressEnter();
            return;
        }
    }

    int result = ps.exitVehicle(vehicleNo);
    if (result == 0)
        showSuccess("Vehicle " + vehicleNo + " exited successfully.");
    else
        showError("Vehicle " + vehicleNo + " not found in system.");

    pressEnter();
}

void userSearchVehicle(ParkingSystem& ps) {
    printHeader("USER PORTAL  |  Search Vehicle");

    string vehicleNo;
    cout << "  Enter vehicle number to search: "; cin >> vehicleNo;
    for (auto& c : vehicleNo) c = toupper(c);

    const ParkRecord* rec = ps.searchVehicle(vehicleNo);
    if (!rec) {
        cout << "\n  Vehicle " << vehicleNo << " is NOT currently parked.\n";
        // Search log for last activity
        cout << "\n  Last activity from log:\n";
        bool found = false;
        for (const auto& log : ps.activityLog) {
            if (log.vehicleNo == vehicleNo) {
                cout << "    Action : " << log.action   << "\n";
                cout << "    Floor  : " << log.floorNo  << "\n";
                cout << "    Slot   : " << log.slotId   << "\n";
                cout << "    Time   : " << log.timestamp << "\n";
                found = true;
                break;
            }
        }
        if (!found) cout << "  No history found for this vehicle.\n";
    } else {
        printLine();
        cout << "  VEHICLE FOUND\n";
        printLine();
        cout << "  Vehicle No  : " << rec->vehicleNo   << "\n";
        cout << "  Type        : " << rec->vehicleType  << "\n";
        cout << "  Floor       : " << rec->floorNo      << "\n";
        cout << "  Slot        : " << rec->slotId       << "\n";
        cout << "  Entry Time  : " << rec->entryTime    << "\n";

        if (ps.fines.count(vehicleNo) && ps.fines.at(vehicleNo) > 0)
            cout << "  Pending Fine: Rs " << ps.fines.at(vehicleNo) << "\n";
    }
    pressEnter();
}

void userViewHistory(ParkingSystem& ps) {
    printHeader("USER PORTAL  |  Parking History & Log");

    if (ps.activityLog.empty()) {
        cout << "  No activity recorded yet.\n";
        pressEnter();
        return;
    }

    cout << left
         << setw(8)  << "Action"
         << setw(16) << "Vehicle No"
         << setw(8)  << "Floor"
         << setw(8)  << "Slot"
         << setw(22) << "Timestamp"
         << setw(10) << "Fine(Rs)"
         << "\n";
    printLine();

    for (const auto& log : ps.activityLog) {
        cout << left
             << setw(8)  << log.action
             << setw(16) << log.vehicleNo
             << setw(8)  << log.floorNo
             << setw(8)  << log.slotId
             << setw(22) << log.timestamp
             << setw(10) << (log.fine > 0 ? "Rs "+to_string((int)log.fine) : "-")
             << "\n";
    }

    cout << "\n  Currently parked vehicles: "
         << ps.activeVehicles.size() << "\n";
    pressEnter();
}

void userMyFine(ParkingSystem& ps) {
    printHeader("USER PORTAL  |  Check My Fine");

    string vehicleNo;
    cout << "  Enter vehicle number: "; cin >> vehicleNo;
    for (auto& c : vehicleNo) c = toupper(c);

    if (ps.fines.count(vehicleNo) && ps.fines[vehicleNo] > 0)
        cout << "\n  Vehicle " << vehicleNo
             << " has a pending fine of Rs " << ps.fines[vehicleNo] << "\n";
    else
        cout << "\n  No pending fine for vehicle " << vehicleNo << ".\n";

    pressEnter();
}

void userPortal(ParkingSystem& ps) {
    while (true) {
        printHeader("USER PORTAL");
        cout << "  [1] Park my vehicle\n";
        cout << "  [2] Exit my vehicle\n";
        cout << "  [3] Search vehicle by number\n";
        cout << "  [4] View history & activity log\n";
        cout << "  [5] Check my fine\n";
        cout << "  [0] Back to main menu\n";
        printLine();
        cout << "  Choice: ";

        int ch;
        cin >> ch;

        switch (ch) {
            case 1: userParkVehicle(ps);   break;
            case 2: userExitVehicle(ps);   break;
            case 3: userSearchVehicle(ps); break;
            case 4: userViewHistory(ps);   break;
            case 5: userMyFine(ps);        break;
            case 0: return;
            default: showError("Invalid choice."); pressEnter();
        }
    }
}

// ─────────────────────────────────────────────────────────────
//  DEMO DATA SEEDER
// ─────────────────────────────────────────────────────────────

void seedDemoData(ParkingSystem& ps) {
    // Floor B1: Basement - mostly 2-wheelers
    ps.addOrUpdateFloor(1, 8000.0, 20, 10, 5);
    // Floor G: Ground - all types
    ps.addOrUpdateFloor(2, 12000.0, 10, 20, 8);
    // Floor 3: Top - heavy vehicles
    ps.addOrUpdateFloor(3, 10000.0, 5, 15, 10);
}

// ─────────────────────────────────────────────────────────────
//  MAIN
// ─────────────────────────────────────────────────────────────

int main() {
    ParkingSystem ps;
    seedDemoData(ps);

    while (true) {
        printHeader("MAIN MENU");
        cout << "  Welcome to SmartPark Campus Management System\n\n";
        cout << "  [1]  DISPLAY PORTAL  (Public - view slot availability)\n";
        cout << "  [2]  ADMIN PORTAL    (Manage floors, sensors, fines)\n";
        cout << "  [3]  USER PORTAL     (Park, exit, search, history)\n";
        cout << "  [0]  Exit\n";
        printLine();
        cout << "  Choose portal: ";

        int ch;
        if (!(cin >> ch)) {
            cin.clear();
            cin.ignore(numeric_limits<streamsize>::max(), '\n');
            continue;
        }

        switch (ch) {
            case 1: displayPortal(ps); break;
            case 2: adminPortal(ps);   break;
            case 3: userPortal(ps);    break;
            case 0:
                cout << "\n  Thank you for using SmartPark. Goodbye!\n\n";
                return 0;
            default:
                showError("Invalid choice. Enter 0-3.");
                pressEnter();
        }
    }
}
