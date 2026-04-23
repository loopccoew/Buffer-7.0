package loop;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.*;

// ===================== MAIN =====================
public class Main {

    static Scanner sc = new Scanner(System.in);
    static ExpenseService expenseService;
    static ExpenseHeap heap = new ExpenseHeap();
    static ExpenseGraph graph = new ExpenseGraph();
    static ExpenseLinkedList history = new ExpenseLinkedList();
    static ExpenseStack stack = new ExpenseStack();
    static ExpenseBST bst = new ExpenseBST();
    static ExpenseCategoryManager categoryManager = new ExpenseCategoryManager();
    
    

    public static void main(String[] args) {

        System.out.println("Connecting to Database...");
        DBConnection.getConnection();
        
        expenseService = new ExpenseService(history, stack, bst, categoryManager);
        expenseService.loadFromDB();
        System.out.println("Welcome to Personal Expense Analyzer!\n");

        int choice;

        do {
            printMenu();
            System.out.print("Enter your choice: ");
            choice = sc.nextInt();
            sc.nextLine();

            switch (choice) {
                case 1 -> addExpense();
                case 2 -> viewAllExpenses();
                case 3 -> deleteExpense();
                case 4 -> undoExpense();
                case 5 -> redoExpense();
                case 6 -> searchByDate();
                case 7 -> viewSortedByAmount();
                case 8 -> viewSortedByDate();
                case 9 -> viewCategoryTotals();
                case 10 -> addBudgetAlert();
                case 11 -> viewBudgetAlerts();
                case 12 -> addCategoryRelation();
                case 13 -> viewSpendingGraph();
                case 14 -> bfsTraversal();
                case 15 -> dfsTraversal();
                case 0 -> System.out.println("Exiting... Goodbye!");
                default -> System.out.println("Invalid choice! Try again.");
            }

            System.out.println();

        } while (choice != 0);

        sc.close();
    }

    // ===================== MENU =====================
    static void printMenu() {
        System.out.println("=================================");
        System.out.println("   Personal Expense Analyzer    ");
        System.out.println("=================================");
        System.out.println(" 1.  Add Expense");
        System.out.println(" 2.  View All Expenses (History)");
        System.out.println(" 3.  Delete Expense");
        System.out.println(" 4.  Undo Last Expense");
        System.out.println(" 5.  Redo Last Expense");
        System.out.println(" 6.  Search Expense by Date (BST)");
        System.out.println(" 7.  View Sorted by Amount (MergeSort)");
        System.out.println(" 8.  View Sorted by Date (QuickSort)");
        System.out.println(" 9.  View Category Totals (HashMap)");
        System.out.println(" 10. Add Budget Alert");
        System.out.println(" 11. View Budget Alerts (Heap)");
        System.out.println(" 12. Add Category Relation (Graph)");
        System.out.println(" 13. View Spending Graph");
        System.out.println(" 14. BFS Traversal");
        System.out.println(" 15. DFS Traversal");
        System.out.println(" 0.  Exit");
        System.out.println("=================================");
    }

    // ===================== EXPENSE FUNCTIONS =====================
    static int expenseCounter = 1; // simple ID generator

    static void addExpense() {
        System.out.println("\n--- Add Expense ---");

        System.out.print("Enter Category (Food/Travel/Shopping etc): ");
        String category = sc.nextLine();

        System.out.print("Enter Amount: Rs.");
        double amount = sc.nextDouble();
        sc.nextLine();

        System.out.print("Enter Note/Description: ");
        String note = sc.nextLine();

        System.out.print("Enter Date (YYYY-MM-DD) or press Enter for today: ");
        String dateInput = sc.nextLine();

        LocalDate date;
        if (dateInput.isEmpty()) {
            date = LocalDate.now();
        } else {
            date = LocalDate.parse(dateInput);
        }

        Expense expense = new Expense(expenseCounter++, amount, category, date, note);

        expenseService.addExpense(expense); 

        System.out.println("Expense Added! → " + expense);
    }

    static void viewAllExpenses() {
        System.out.println("\n--- All Expenses (Linked List) ---");
        if (history.getSize() == 0) {
            System.out.println("No expenses added yet.");
            return;
        }
        history.printAll();
    }

    static void deleteExpense() {
        System.out.println("\n--- Delete Expense ---");
        System.out.print("Enter Expense ID to delete: ");
        int id = sc.nextInt();
        sc.nextLine();
        history.remove(id);
        System.out.println("Expense ID " + id + " removed from history.");
    }

    static void undoExpense() {
        System.out.println("\n--- Undo ---");
        Expense e = stack.undo();
        if (e != null) {
            System.out.println("Undone: " + e);
        } else {
            System.out.println("Nothing to undo.");
        }
    }

    static void redoExpense() {
        System.out.println("\n--- Redo ---");
        Expense e = stack.redo();
        if (e != null) {
            System.out.println("Redone: " + e);
        } else {
            System.out.println("Nothing to redo.");
        }
    }

    static void searchByDate() {
        System.out.println("\n--- Search by Date (BST) ---");
        System.out.print("Enter date (YYYY-MM-DD): ");
        String input = sc.nextLine();
        LocalDate date = LocalDate.parse(input);
        Expense result = bst.search(date);
        if (result != null) {
            System.out.println("Found: " + result);
        } else {
            System.out.println("No expense found for date: " + date);
        }
    }

    static void viewSortedByAmount() {
        System.out.println("\n--- Sorted by Amount (MergeSort) ---");
        List<Expense> list = history.toList();
        if (list.isEmpty()) {
            System.out.println("No expenses to sort.");
            return;
        }
        List<Expense> sorted = ExpenseSorter.mergeSort(list);
        for (Expense e : sorted) {
            System.out.println(e);
        }
    }

    static void viewSortedByDate() {
        System.out.println("\n--- Sorted by Date (QuickSort) ---");
        List<Expense> list = history.toList();
        if (list.isEmpty()) {
            System.out.println("No expenses to sort.");
            return;
        }
        ExpenseSorter.quickSort(list, 0, list.size() - 1);
        for (Expense e : list) {
            System.out.println(e);
        }
    }

    static void viewCategoryTotals() {
        System.out.println("\n--- Category Totals (HashMap) ---");
        HashMap<String, Double> totals = categoryManager.getAllTotals();
        if (totals.isEmpty()) {
            System.out.println("No expenses added yet.");
            return;
        }
        for (String cat : totals.keySet()) {
            System.out.println(cat + " → Rs." + totals.get(cat));
        }
        System.out.println("Top Category: " + categoryManager.getTopCategory());
    }

    // ===================== HEAP FUNCTIONS =====================
    static void addBudgetAlert() {
        System.out.println("\n--- Add Budget Alert (Heap) ---");

        System.out.print("Enter Category: ");
        String category = sc.nextLine();

        System.out.print("Enter Monthly Limit: Rs.");
        double limit = sc.nextDouble();

        System.out.print("Enter Amount Spent so far: Rs.");
        double spent = sc.nextDouble();
        sc.nextLine();

        heap.addAlert(category, limit, spent);

        double percent = (spent / limit) * 100;
        System.out.println("Alert added! Usage: " + String.format("%.1f", percent) + "%");

        if (percent >= 90) {
            System.out.println("WARNING: Over 90% of " + category + " budget used!");
        } else if (percent >= 75) {
            System.out.println("CAUTION: Over 75% of " + category + " budget used!");
        }
    }

    static void viewBudgetAlerts() {
        System.out.println("\n--- Budget Alerts (Highest Usage First) ---");
        if (!heap.hasAlerts()) {
            System.out.println("No alerts found. Add budget alerts first.");
            return;
        }
        heap.printAllAlerts();
    }

    // ===================== GRAPH FUNCTIONS =====================
    static void addCategoryRelation() {
        System.out.println("\n--- Add Category Relation (Graph) ---");

        System.out.print("Enter FROM category: ");
        String from = sc.nextLine();

        System.out.print("Enter TO category: ");
        String to = sc.nextLine();

        graph.addRelation(from, to);
        System.out.println("Relation added: " + from + " → " + to);
    }

    static void viewSpendingGraph() {
        System.out.println("\n--- Spending Flow Graph ---");
        if (graph.adjList.isEmpty()) {
            System.out.println("Graph is empty. Add category relations first.");
            return;
        }
        graph.printGraph();
    }

    static void bfsTraversal() {
        System.out.println("\n--- BFS Traversal ---");
        if (graph.adjList.isEmpty()) {
            System.out.println("Graph is empty. Add category relations first.");
            return;
        }
        System.out.print("Enter starting category: ");
        String start = sc.nextLine();
        List<String> result = graph.bfs(start);
        if (result.isEmpty()) {
            System.out.println("Category not found.");
        } else {
            System.out.println("BFS Order: " + result);
        }
    }

    static void dfsTraversal() {
        System.out.println("\n--- DFS Traversal ---");
        if (graph.adjList.isEmpty()) {
            System.out.println("Graph is empty. Add category relations first.");
            return;
        }
        System.out.print("Enter starting category: ");
        String start = sc.nextLine();
        List<String> result = graph.dfs(start);
        if (result.isEmpty()) {
            System.out.println("Category not found.");
        } else {
            System.out.println("DFS Order: " + result);
        }
    }
}

// ===================== DB CONNECTION =====================
class DBConnection {
	private static final String URL ="jdbc:mysql://localhost:3306/PEA_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
    private static final String USER = "expense_user";
    private static final String PASSWORD = "1234";

    public static Connection getConnection() {
        Connection conn = null;
        try {
            conn = DriverManager.getConnection(URL, USER, PASSWORD);
            System.out.println("Database Connected Successfully!");
        } catch (SQLException e) {
            System.out.println("Connection Failed!");
            e.printStackTrace();
        }
        return conn;
    }
}

// ===================== USER =====================
class User {
    int id;
    String name;
    String email;
    String password;

    public User(int id, String name, String email, String password) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
    }
}

// ===================== EXPENSE =====================
class Expense {
    int id;
    double amount;
    String category;
    String note;
    LocalDate date;

    public Expense(int id, double amount, String category, LocalDate date, String note) {
        this.id = id;
        this.amount = amount;
        this.category = category;
        this.date = date;
        this.note = note;
    }

    // ✅ Fixed — returns actual field values
    public int getId() {
        return id;
    }

    public double getAmount() {
        return amount;
    }

    public LocalDate getDate() {
        return date;
    }

    public String toString() {
        return "ID:" + id + " | " + category + " | Rs." + amount + " | " + date + " | " + note;
    }
}

// ===================== STACK — UNDO/REDO =====================
class ExpenseStack {
    private Stack<Expense> undoStack = new Stack<>();
    private Stack<Expense> redoStack = new Stack<>();

    public void push(Expense e) {
        undoStack.push(e);
        redoStack.clear();
    }

    public Expense undo() {
        if (!undoStack.isEmpty()) {
            Expense e = undoStack.pop();
            redoStack.push(e);
            return e;
        }
        return null;
    }

    public Expense redo() {
        if (!redoStack.isEmpty()) {
            Expense e = redoStack.pop();
            undoStack.push(e);
            return e;
        }
        return null;
    }
}

// ===================== LINKED LIST — HISTORY =====================
class ExpenseLinkedList {
    private class Node {
        Expense data;
        Node next;
        Node prev;

        Node(Expense data) {
            this.data = data;
        }
    }

    private Node head = null;
    private Node tail = null;
    private int size = 0;

    public void add(Expense e) {
        Node newNode = new Node(e);
        if (head == null) {
            head = tail = newNode;
        } else {
            tail.next = newNode;
            newNode.prev = tail;
            tail = newNode;
        }
        size++;
    }

    public void remove(int expenseId) {
        Node current = head;
        while (current != null) {
            if (current.data.getId() == expenseId) {
                if (current == head) {
                    head = head.next;
                    if (head != null) head.prev = null;
                } else if (current == tail) {
                    tail = tail.prev;
                    if (tail != null) tail.next = null;
                } else {
                    current.prev.next = current.next;
                    current.next.prev = current.prev;
                }
                size--;
                return;
            }
            current = current.next;
        }
        System.out.println("Expense ID " + expenseId + " not found.");
    }

    public void printAll() {
        Node temp = head;
        while (temp != null) {
            System.out.println(temp.data);
            temp = temp.next;
        }
    }

    // ✅ Added — needed for sorting
    public List<Expense> toList() {
        List<Expense> list = new ArrayList<>();
        Node temp = head;
        while (temp != null) {
            list.add(temp.data);
            temp = temp.next;
        }
        return list;
    }

    public int getSize() {
        return size;
    }
}

// ===================== BST — DATE SEARCH =====================
class ExpenseBST {
    class BSTNode {
        Expense data;
        BSTNode left, right;

        BSTNode(Expense data) {
            this.data = data;
        }
    }

    BSTNode root;

    public void insert(Expense e) {
        root = insertRec(root, e);
    }

    private BSTNode insertRec(BSTNode node, Expense e) {
        if (node == null) return new BSTNode(e);

        // ✅ Fixed — compare LocalDate directly, no conversion needed
        if (e.date.isBefore(node.data.date)) {
            node.left = insertRec(node.left, e);
        } else {
            node.right = insertRec(node.right, e);
        }
        return node;
    }

    public Expense search(LocalDate date) {
        return searchRec(root, date);
    }

    private Expense searchRec(BSTNode node, LocalDate date) {
        if (node == null) return null;
        if (date.isEqual(node.data.date)) return node.data;
        if (date.isBefore(node.data.date)) return searchRec(node.left, date);
        return searchRec(node.right, date);
    }

    public List<Expense> inorder() {
        List<Expense> list = new ArrayList<>();
        inorderRec(root, list);
        return list;
    }

    private void inorderRec(BSTNode node, List<Expense> list) {
        if (node != null) {
            inorderRec(node.left, list);
            list.add(node.data);
            inorderRec(node.right, list);
        }
    }
}

// ===================== HASHMAP — CATEGORY TOTALS =====================
class ExpenseCategoryManager {
    private HashMap<String, Double> categoryTotals = new HashMap<>();
    private HashMap<String, List<Expense>> categoryExpenses = new HashMap<>();

    public void addExpense(Expense e) {
        categoryTotals.put(e.category,
                categoryTotals.getOrDefault(e.category, 0.0) + e.amount);
        categoryExpenses.putIfAbsent(e.category, new ArrayList<>());
        categoryExpenses.get(e.category).add(e);
    }

    public double getTotal(String category) {
        return categoryTotals.getOrDefault(category, 0.0);
    }

    public HashMap<String, Double> getAllTotals() {
        return categoryTotals;
    }

    public String getTopCategory() {
        String top = null;
        double max = -1;
        for (String key : categoryTotals.keySet()) {
            if (categoryTotals.get(key) > max) {
                max = categoryTotals.get(key);
                top = key;
            }
        }
        return top;
    }
}

// ===================== SORTER — MERGE, QUICK, BINARY =====================
class ExpenseSorter {

    public static List<Expense> mergeSort(List<Expense> list) {
        if (list.size() <= 1) return list;
        int mid = list.size() / 2;
        List<Expense> left = mergeSort(new ArrayList<>(list.subList(0, mid)));
        List<Expense> right = mergeSort(new ArrayList<>(list.subList(mid, list.size())));
        return merge(left, right);
    }

    private static List<Expense> merge(List<Expense> left, List<Expense> right) {
        List<Expense> result = new ArrayList<>();
        int i = 0, j = 0;
        while (i < left.size() && j < right.size()) {
            // ✅ Fixed — getAmount() now returns double correctly
            if (left.get(i).getAmount() <= right.get(j).getAmount()) {
                result.add(left.get(i++));
            } else {
                result.add(right.get(j++));
            }
        }
        while (i < left.size()) result.add(left.get(i++));
        while (j < right.size()) result.add(right.get(j++));
        return result;
    }

    public static void quickSort(List<Expense> list, int low, int high) {
        if (low < high) {
            int pi = partition(list, low, high);
            quickSort(list, low, pi - 1);
            quickSort(list, pi + 1, high);
        }
    }

    private static int partition(List<Expense> list, int low, int high) {
        Expense pivot = list.get(high);
        int i = low - 1;
        for (int j = low; j < high; j++) {
            if (list.get(j).getDate().isBefore(pivot.getDate()) ||
                list.get(j).getDate().isEqual(pivot.getDate())) {
                i++;
                Expense temp = list.get(i);
                list.set(i, list.get(j));
                list.set(j, temp);
            }
        }
        Expense temp = list.get(i + 1);
        list.set(i + 1, list.get(high));
        list.set(high, temp);
        return i + 1;
    }

    public static int binarySearch(List<Expense> sorted, double amount) {
        int low = 0, high = sorted.size() - 1;
        while (low <= high) {
            int mid = (low + high) / 2;
            double midVal = sorted.get(mid).getAmount();
            if (midVal == amount) return mid;
            else if (midVal < amount) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }
}

// ===================== HEAP — BUDGET ALERTS =====================
class ExpenseHeap {

    // ✅ Fixed — BudgetAlert is inner class of ExpenseHeap
    class BudgetAlert {
        String category;
        double limit;
        double spent;

        public BudgetAlert(String category, double limit, double spent) {
            this.category = category;
            this.limit = limit;
            this.spent = spent;
        }

        public double getUsagePercent() {
            if (limit == 0) return 0;
            return (spent / limit) * 100;
        }

        public String toString() {
            return category + " → " + String.format("%.1f", getUsagePercent())
                    + "% used (Spent: Rs." + spent + " / Limit: Rs." + limit + ")";
        }
    }

    // ✅ Fixed — PriorityQueue is field of ExpenseHeap, NOT inside BudgetAlert
    PriorityQueue<BudgetAlert> alertQueue = new PriorityQueue<>(
            Comparator.comparingDouble(BudgetAlert::getUsagePercent).reversed()
    );

    public void addAlert(String category, double limit, double spent) {
        alertQueue.offer(new BudgetAlert(category, limit, spent));
    }

    public BudgetAlert getTopAlert() {
        return alertQueue.poll();
    }

    public BudgetAlert peekTopAlert() {
        return alertQueue.peek();
    }

    public boolean hasAlerts() {
        return !alertQueue.isEmpty();
    }

    public void printAllAlerts() {
        if (alertQueue.isEmpty()) {
            System.out.println("No budget alerts.");
            return;
        }
        PriorityQueue<BudgetAlert> temp = new PriorityQueue<>(alertQueue);
        System.out.println("=== Budget Alerts (High to Low) ===");
        while (!temp.isEmpty()) {
            System.out.println(temp.poll());
        }
    }
}

// ===================== GRAPH — SPENDING FLOW =====================
class ExpenseGraph {
    HashMap<String, List<String>> adjList = new HashMap<>();

    public void addCategory(String category) {
        adjList.putIfAbsent(category, new ArrayList<>());
    }

    public void addRelation(String from, String to) {
        addCategory(from);
        addCategory(to);
        adjList.get(from).add(to);
    }

    public List<String> bfs(String start) {
        List<String> result = new ArrayList<>();
        HashSet<String> visited = new HashSet<>();
        Queue<String> queue = new LinkedList<>();

        queue.add(start);
        visited.add(start);

        while (!queue.isEmpty()) {
            String curr = queue.poll();
            result.add(curr);
            for (String neighbour : adjList.getOrDefault(curr, new ArrayList<>())) {
                if (!visited.contains(neighbour)) {
                    visited.add(neighbour);
                    queue.add(neighbour);
                }
            }
        }
        return result;
    }

    public List<String> dfs(String start) {
        List<String> result = new ArrayList<>();
        HashSet<String> visited = new HashSet<>();
        Stack<String> stack = new Stack<>();

        stack.push(start);

        while (!stack.isEmpty()) {
            String curr = stack.pop();
            if (!visited.contains(curr)) {
                visited.add(curr);
                result.add(curr);
                for (String neighbor : adjList.getOrDefault(curr, new ArrayList<>())) {
                    if (!visited.contains(neighbor)) {
                        stack.push(neighbor);
                    }
                }
            }
        }
        return result;
    }

    public void printGraph() {
        System.out.println("=== Spending Flow Graph ===");
        for (String category : adjList.keySet()) {
            System.out.println(category + " → " + adjList.get(category));
        }
    }
}
