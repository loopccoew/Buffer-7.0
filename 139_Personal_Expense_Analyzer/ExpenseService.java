package loop;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

class ExpenseService {

    ExpenseLinkedList history;
    ExpenseStack stack;
    ExpenseBST bst;
    ExpenseCategoryManager categoryManager;
    ExpenseDAO dao;

    public ExpenseService(ExpenseLinkedList history,
                          ExpenseStack stack,
                          ExpenseBST bst,
                          ExpenseCategoryManager categoryManager) {

        this.history = history;
        this.stack = stack;
        this.bst = bst;
        this.categoryManager = categoryManager;
        this.dao = new ExpenseDAO();
    }

    public void addExpense(Expense e) {

        // 🔹 DSA
        history.add(e);
        stack.push(e);
        bst.insert(e);
        categoryManager.addExpense(e);

        // 🔹 DB
        dao.insertExpense(e);
    }
    
    public void loadFromDB() {

        try {
            Connection conn = DBConnection.getConnection();

            String query = "SELECT * FROM expenses";
            Statement stmt = conn.createStatement();

            ResultSet rs = stmt.executeQuery(query);

            while (rs.next()) {

                Expense e = new Expense(
                        rs.getInt("id"),
                        rs.getDouble("amount"),
                        rs.getString("category"),
                        rs.getDate("date").toLocalDate(),
                        rs.getString("note")
                );

                // add to DSA
                history.add(e);
                stack.push(e);
                bst.insert(e);
                categoryManager.addExpense(e);
            }

            conn.close();

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}