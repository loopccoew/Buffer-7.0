package loop;

import javax.swing.*;
import javax.swing.Timer;
import javax.swing.border.*;
import javax.swing.table.*;
import java.awt.*;
import java.awt.event.*;
import java.awt.geom.*;
import java.time.LocalDate;
import java.util.*;
import java.util.List;

// ===================== APP ENTRY POINT =====================
public class ExpenseUI {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            try {
                UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
            } catch (Exception e) {
                e.printStackTrace();
            }
            new LoginFrame().setVisible(true);
        });
    }
}

// ===================== THEME CONSTANTS =====================
class Theme {
    static final Color BG_DARK       = new Color(13, 17, 23);
    static final Color BG_CARD       = new Color(22, 27, 34);
    static final Color BG_SIDEBAR    = new Color(18, 22, 29);
    static final Color ACCENT        = new Color(88, 166, 255);
    static final Color ACCENT_GREEN  = new Color(63, 185, 80);
    static final Color ACCENT_RED    = new Color(248, 81, 73);
    static final Color ACCENT_ORANGE = new Color(255, 166, 38);
    static final Color TEXT_PRIMARY  = new Color(230, 237, 243);
    static final Color TEXT_MUTED    = new Color(110, 118, 129);
    static final Color BORDER        = new Color(33, 38, 45);

    static final Font FONT_TITLE  = new Font("Segoe UI", Font.BOLD, 22);
    static final Font FONT_HEADER = new Font("Segoe UI", Font.BOLD, 14);
    static final Font FONT_BODY   = new Font("Segoe UI", Font.PLAIN, 13);
    static final Font FONT_SMALL  = new Font("Segoe UI", Font.PLAIN, 11);
    static final Font FONT_MONO   = new Font("Consolas", Font.PLAIN, 13);
}

// ===================== LOGIN FRAME =====================
class LoginFrame extends JFrame {

    public LoginFrame() {
        setTitle("Expense Analyzer — Login");
        setSize(420, 520);
        setLocationRelativeTo(null);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setResizable(false);

        JPanel main = new JPanel() {
            protected void paintComponent(Graphics g) {
                super.paintComponent(g);
                Graphics2D g2 = (Graphics2D) g;
                g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                g2.setColor(Theme.BG_DARK);
                g2.fillRect(0, 0, getWidth(), getHeight());
                // subtle grid lines
                g2.setColor(new Color(255, 255, 255, 8));
                for (int i = 0; i < getWidth(); i += 40) {
                    g2.drawLine(i, 0, i, getHeight());
                }
                for (int i = 0; i < getHeight(); i += 40) {
                    g2.drawLine(0, i, getWidth(), i);
                }
            }
        };
        main.setLayout(new GridBagLayout());

        JPanel card = new JPanel();
        card.setLayout(new BoxLayout(card, BoxLayout.Y_AXIS));
        card.setBackground(Theme.BG_CARD);
        card.setBorder(new CompoundBorder(
            new LineBorder(Theme.BORDER, 1, true),
            new EmptyBorder(40, 40, 40, 40)
        ));
        card.setPreferredSize(new Dimension(340, 400));

        // Logo / Title
        JLabel icon = new JLabel("💰", SwingConstants.CENTER);
        icon.setFont(new Font("Segoe UI Emoji", Font.PLAIN, 40));
        icon.setAlignmentX(Component.CENTER_ALIGNMENT);

        JLabel title = new JLabel("Expense Analyzer");
        title.setFont(Theme.FONT_TITLE);
        title.setForeground(Theme.TEXT_PRIMARY);
        title.setAlignmentX(Component.CENTER_ALIGNMENT);

        JLabel subtitle = new JLabel("Sign in to your account");
        subtitle.setFont(Theme.FONT_SMALL);
        subtitle.setForeground(Theme.TEXT_MUTED);
        subtitle.setAlignmentX(Component.CENTER_ALIGNMENT);

        // Fields
        JLabel emailLabel = makeLabel("Email");
        JTextField emailField = makeTextField("Enter your email");

        JLabel passLabel = makeLabel("Password");
        JPasswordField passField = new JPasswordField();
        styleTextField(passField, "Enter password");

        // Login button
        JButton loginBtn = makePrimaryButton("Sign In");
        loginBtn.setAlignmentX(Component.CENTER_ALIGNMENT);
        loginBtn.setMaximumSize(new Dimension(Integer.MAX_VALUE, 42));

        // Skip to app (for testing without DB)
        JButton skipBtn = new JButton("Skip → Enter as Guest");
        skipBtn.setFont(Theme.FONT_SMALL);
        skipBtn.setForeground(Theme.ACCENT);
        skipBtn.setBackground(null);
        skipBtn.setBorderPainted(false);
        skipBtn.setContentAreaFilled(false);
        skipBtn.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        skipBtn.setAlignmentX(Component.CENTER_ALIGNMENT);

        loginBtn.addActionListener(e -> openMain("User"));
        skipBtn.addActionListener(e -> openMain("Guest"));

        card.add(icon);
        card.add(Box.createVerticalStrut(8));
        card.add(title);
        card.add(Box.createVerticalStrut(4));
        card.add(subtitle);
        card.add(Box.createVerticalStrut(28));
        card.add(emailLabel);
        card.add(Box.createVerticalStrut(6));
        card.add(emailField);
        card.add(Box.createVerticalStrut(16));
        card.add(passLabel);
        card.add(Box.createVerticalStrut(6));
        card.add(passField);
        card.add(Box.createVerticalStrut(24));
        card.add(loginBtn);
        card.add(Box.createVerticalStrut(12));
        card.add(skipBtn);

        main.add(card);
        setContentPane(main);
    }

    void openMain(String username) {
        new MainAppFrame(username).setVisible(true);
        dispose();
    }

    JLabel makeLabel(String text) {
        JLabel l = new JLabel(text);
        l.setFont(Theme.FONT_SMALL);
        l.setForeground(Theme.TEXT_MUTED);
        l.setAlignmentX(Component.LEFT_ALIGNMENT);
        return l;
    }

    JTextField makeTextField(String placeholder) {
        JTextField f = new JTextField();
        styleTextField(f, placeholder);
        return f;
    }

    void styleTextField(JTextField f, String placeholder) {
        f.setFont(Theme.FONT_BODY);
        f.setBackground(Theme.BG_DARK);
        f.setForeground(Theme.TEXT_PRIMARY);
        f.setCaretColor(Theme.ACCENT);
        f.setBorder(new CompoundBorder(
            new LineBorder(Theme.BORDER, 1, true),
            new EmptyBorder(8, 12, 8, 12)
        ));
        f.setMaximumSize(new Dimension(Integer.MAX_VALUE, 40));
        f.setAlignmentX(Component.LEFT_ALIGNMENT);
    }

    JButton makePrimaryButton(String text) {
        JButton b = new JButton(text) {
            protected void paintComponent(Graphics g) {
                Graphics2D g2 = (Graphics2D) g;
                g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                if (getModel().isPressed()) {
                    g2.setColor(Theme.ACCENT.darker());
                } else if (getModel().isRollover()) {
                    g2.setColor(Theme.ACCENT.brighter());
                } else {
                    g2.setColor(Theme.ACCENT);
                }
                g2.fillRoundRect(0, 0, getWidth(), getHeight(), 8, 8);
                g2.setColor(Color.WHITE);
                g2.setFont(getFont());
                FontMetrics fm = g2.getFontMetrics();
                int x = (getWidth() - fm.stringWidth(getText())) / 2;
                int y = (getHeight() + fm.getAscent() - fm.getDescent()) / 2;
                g2.drawString(getText(), x, y);
            }
        };
        b.setFont(Theme.FONT_HEADER);
        b.setContentAreaFilled(false);
        b.setBorderPainted(false);
        b.setFocusPainted(false);
        b.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        return b;
    }
}

// ===================== MAIN APP FRAME =====================
class MainAppFrame extends JFrame {

    ExpenseHeap heap = new ExpenseHeap();
    ExpenseGraph graph = new ExpenseGraph();
    ExpenseLinkedList history = new ExpenseLinkedList();
    ExpenseStack expStack = new ExpenseStack();
    ExpenseBST bst = new ExpenseBST();
    ExpenseCategoryManager catManager = new ExpenseCategoryManager();
    int expenseCounter = 1;

    DefaultTableModel tableModel;
    JLabel totalLabel, countLabel, topCatLabel;
    JPanel contentPanel;
    CardLayout cardLayout;

    public MainAppFrame(String username) {
        setTitle("Personal Expense Analyzer");
        setSize(1100, 700);
        setLocationRelativeTo(null);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setMinimumSize(new Dimension(900, 600));

        JPanel root = new JPanel(new BorderLayout(0, 0));
        root.setBackground(Theme.BG_DARK);

        root.add(buildSidebar(username), BorderLayout.WEST);
        root.add(buildContent(), BorderLayout.CENTER);

        setContentPane(root);
    }

    // ===================== SIDEBAR =====================
    JPanel buildSidebar(String username) {
        JPanel sidebar = new JPanel();
        sidebar.setPreferredSize(new Dimension(210, 0));
        sidebar.setBackground(Theme.BG_SIDEBAR);
        sidebar.setLayout(new BoxLayout(sidebar, BoxLayout.Y_AXIS));
        sidebar.setBorder(new MatteBorder(0, 0, 0, 1, Theme.BORDER));

        // App name
        JLabel appName = new JLabel("  💰 PEA");
        appName.setFont(new Font("Segoe UI", Font.BOLD, 18));
        appName.setForeground(Theme.TEXT_PRIMARY);
        appName.setBorder(new EmptyBorder(24, 16, 8, 16));
        appName.setAlignmentX(Component.LEFT_ALIGNMENT);
        sidebar.add(appName);

        // User pill
        JPanel userPill = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 8));
        userPill.setBackground(Theme.BG_CARD);
        userPill.setBorder(new CompoundBorder(
            new MatteBorder(1, 0, 1, 0, Theme.BORDER),
            new EmptyBorder(0, 8, 0, 8)
        ));
        userPill.setMaximumSize(new Dimension(Integer.MAX_VALUE, 50));
        userPill.setAlignmentX(Component.LEFT_ALIGNMENT);

        JLabel avatar = new JLabel("👤");
        avatar.setFont(new Font("Segoe UI Emoji", Font.PLAIN, 20));
        JLabel uname = new JLabel(username);
        uname.setFont(Theme.FONT_BODY);
        uname.setForeground(Theme.TEXT_PRIMARY);
        userPill.add(avatar);
        userPill.add(uname);
        sidebar.add(userPill);

        sidebar.add(Box.createVerticalStrut(16));

        // Nav items
        String[][] navItems = {
            {"🏠", "Dashboard",    "DASHBOARD"},
            {"➕", "Add Expense",  "ADD"},
            {"📋", "All Expenses", "LIST"},
            {"📊", "Categories",   "CATEGORIES"},
            {"🔔", "Budget Alerts","ALERTS"},
            {"🌐", "Spend Graph",  "GRAPH"},
            {"🌳", "BST Search",   "BST"},
            {"↩️", "Undo / Redo",  "UNDO"},
        };

        for (String[] item : navItems) {
            sidebar.add(makeNavButton(item[0], item[1], item[2]));
        }

        sidebar.add(Box.createVerticalGlue());

        JLabel version = new JLabel("  DSA Project v1.0");
        version.setFont(Theme.FONT_SMALL);
        version.setForeground(Theme.TEXT_MUTED);
        version.setBorder(new EmptyBorder(0, 12, 16, 0));
        sidebar.add(version);

        return sidebar;
    }

    JButton makeNavButton(String icon, String label, String card) {
        JButton btn = new JButton(icon + "  " + label) {
            protected void paintComponent(Graphics g) {
                Graphics2D g2 = (Graphics2D) g;
                g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                if (getModel().isRollover()) {
                    g2.setColor(new Color(88, 166, 255, 25));
                    g2.fillRoundRect(4, 2, getWidth() - 8, getHeight() - 4, 8, 8);
                }
                super.paintComponent(g);
            }
        };
        btn.setFont(Theme.FONT_BODY);
        btn.setForeground(Theme.TEXT_MUTED);
        btn.setBackground(null);
        btn.setBorderPainted(false);
        btn.setContentAreaFilled(false);
        btn.setFocusPainted(false);
        btn.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        btn.setHorizontalAlignment(SwingConstants.LEFT);
        btn.setBorder(new EmptyBorder(10, 20, 10, 20));
        btn.setMaximumSize(new Dimension(Integer.MAX_VALUE, 42));
        btn.setAlignmentX(Component.LEFT_ALIGNMENT);
        btn.addActionListener(e -> {
            cardLayout.show(contentPanel, card);
            btn.setForeground(Theme.ACCENT);
        });
        return btn;
    }

    // ===================== CONTENT AREA =====================
    JPanel buildContent() {
        cardLayout = new CardLayout();
        contentPanel = new JPanel(cardLayout);
        contentPanel.setBackground(Theme.BG_DARK);

        contentPanel.add(buildDashboard(),   "DASHBOARD");
        contentPanel.add(buildAddPanel(),    "ADD");
        contentPanel.add(buildListPanel(),   "LIST");
        contentPanel.add(buildCatPanel(),    "CATEGORIES");
        contentPanel.add(buildAlertsPanel(), "ALERTS");
        contentPanel.add(buildGraphPanel(),  "GRAPH");
        contentPanel.add(buildBSTPanel(),    "BST");
        contentPanel.add(buildUndoPanel(),   "UNDO");

        cardLayout.show(contentPanel, "DASHBOARD");
        return contentPanel;
    }

    // ===================== DASHBOARD =====================
    JPanel buildDashboard() {
        JPanel p = new JPanel(new BorderLayout(0, 20));
        p.setBackground(Theme.BG_DARK);
        p.setBorder(new EmptyBorder(28, 28, 28, 28));

        JLabel title = new JLabel("Dashboard");
        title.setFont(Theme.FONT_TITLE);
        title.setForeground(Theme.TEXT_PRIMARY);
        p.add(title, BorderLayout.NORTH);

        // Stats row
        JPanel statsRow = new JPanel(new GridLayout(1, 3, 16, 0));
        statsRow.setBackground(Theme.BG_DARK);

        totalLabel   = makeStatCard("Total Spent", "₹0.00", Theme.ACCENT);
        countLabel   = makeStatCard("Transactions", "0", Theme.ACCENT_GREEN);
        topCatLabel  = makeStatCard("Top Category", "—", Theme.ACCENT_ORANGE);

        statsRow.add(totalLabel.getParent());
        statsRow.add(countLabel.getParent());
        statsRow.add(topCatLabel.getParent());

        // Recent table
        JPanel recentCard = makeCard("Recent Expenses");
        String[] cols = {"ID", "Category", "Amount", "Date", "Note"};
        tableModel = new DefaultTableModel(cols, 0) {
            public boolean isCellEditable(int r, int c) { return false; }
        };
        JTable table = makeStyledTable(tableModel);
        JScrollPane scroll = new JScrollPane(table);
        styleScrollPane(scroll);
        recentCard.add(scroll, BorderLayout.CENTER);

        JPanel center = new JPanel(new BorderLayout(0, 16));
        center.setBackground(Theme.BG_DARK);
        center.add(statsRow, BorderLayout.NORTH);
        center.add(recentCard, BorderLayout.CENTER);

        p.add(center, BorderLayout.CENTER);
        return p;
    }

    // ===================== ADD EXPENSE PANEL =====================
    JPanel buildAddPanel() {
        JPanel p = new JPanel(new BorderLayout());
        p.setBackground(Theme.BG_DARK);
        p.setBorder(new EmptyBorder(28, 28, 28, 28));

        JLabel title = new JLabel("Add New Expense");
        title.setFont(Theme.FONT_TITLE);
        title.setForeground(Theme.TEXT_PRIMARY);
        p.add(title, BorderLayout.NORTH);

        JPanel card = makeCard("Expense Details");

        String[] categories = {"Food", "Travel", "Shopping", "Health",
                               "Education", "Entertainment", "Utilities", "Other"};
        JComboBox<String> catBox = new JComboBox<>(categories);
        styleComboBox(catBox);

        JTextField amountField = makeInput("e.g. 500.00");
        JTextField noteField   = makeInput("Brief description");
        JTextField dateField   = makeInput("YYYY-MM-DD  (leave blank for today)");

        JButton addBtn = makeActionButton("➕  Add Expense", Theme.ACCENT_GREEN);
        addBtn.addActionListener(e -> {
            try {
                String cat    = (String) catBox.getSelectedItem();
                double amount = Double.parseDouble(amountField.getText().trim());
                String note   = noteField.getText().trim();
                String dateStr = dateField.getText().trim();
                LocalDate date = dateStr.isEmpty() ? LocalDate.now() : LocalDate.parse(dateStr);

                Expense exp = new Expense(expenseCounter++, amount, cat, date, note);
                history.add(exp);
                expStack.push(exp);
                bst.insert(exp);
                catManager.addExpense(exp);

                // Add to table
                tableModel.addRow(new Object[]{
                    exp.getId(), cat, "₹" + amount, date, note
                });

                refreshStats();

                amountField.setText("");
                noteField.setText("");
                dateField.setText("");

                showToast(p, "Expense added successfully!", Theme.ACCENT_GREEN);
            } catch (Exception ex) {
                showToast(p, "Invalid input! Check amount/date.", Theme.ACCENT_RED);
            }
        });

        // Form layout
        JPanel form = new JPanel();
        form.setBackground(Theme.BG_CARD);
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));

        form.add(makeFormRow("Category",    catBox));
        form.add(Box.createVerticalStrut(12));
        form.add(makeFormRow("Amount (₹)",  amountField));
        form.add(Box.createVerticalStrut(12));
        form.add(makeFormRow("Note",        noteField));
        form.add(Box.createVerticalStrut(12));
        form.add(makeFormRow("Date",        dateField));
        form.add(Box.createVerticalStrut(20));
        form.add(addBtn);

        card.add(form, BorderLayout.CENTER);

        JPanel wrap = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wrap.setBackground(Theme.BG_DARK);
        wrap.add(card);
        p.add(wrap, BorderLayout.CENTER);
        return p;
    }

    // ===================== ALL EXPENSES =====================
    JPanel buildListPanel() {
        JPanel p = new JPanel(new BorderLayout(0, 16));
        p.setBackground(Theme.BG_DARK);
        p.setBorder(new EmptyBorder(28, 28, 28, 28));

        JLabel title = new JLabel("All Expenses");
        title.setFont(Theme.FONT_TITLE);
        title.setForeground(Theme.TEXT_PRIMARY);

        // Toolbar
        JPanel toolbar = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 0));
        toolbar.setBackground(Theme.BG_DARK);

        JButton sortAmt  = makeSmallButton("Sort by Amount",   Theme.ACCENT);
        JButton sortDate = makeSmallButton("Sort by Date",     Theme.ACCENT);
        JButton deleteBtn = makeSmallButton("Delete Selected", Theme.ACCENT_RED);

        sortAmt.addActionListener(e -> {
            List<Expense> sorted = ExpenseSorter.mergeSort(history.toList());
            refreshTableWith(sorted);
        });

        sortDate.addActionListener(e -> {
            List<Expense> list = history.toList();
            ExpenseSorter.quickSort(list, 0, list.size() - 1);
            refreshTableWith(list);
        });

        deleteBtn.addActionListener(e -> {
            // delete last added for simplicity
            showToast(p, "Select row to delete (feature via table click)", Theme.TEXT_MUTED);
        });

        toolbar.add(sortAmt);
        toolbar.add(sortDate);
        toolbar.add(deleteBtn);

        JPanel top = new JPanel(new BorderLayout());
        top.setBackground(Theme.BG_DARK);
        top.add(title, BorderLayout.WEST);
        top.add(toolbar, BorderLayout.EAST);
        p.add(top, BorderLayout.NORTH);

        JPanel card = makeCard("Expense History (Linked List)");
        JTable table = makeStyledTable(tableModel);
        JScrollPane scroll = new JScrollPane(table);
        styleScrollPane(scroll);
        card.add(scroll, BorderLayout.CENTER);
        p.add(card, BorderLayout.CENTER);
        return p;
    }

    // ===================== CATEGORIES =====================
    JPanel buildCatPanel() {
        JPanel p = new JPanel(new BorderLayout(0, 16));
        p.setBackground(Theme.BG_DARK);
        p.setBorder(new EmptyBorder(28, 28, 28, 28));

        JLabel title = new JLabel("Category Totals  (HashMap)");
        title.setFont(Theme.FONT_TITLE);
        title.setForeground(Theme.TEXT_PRIMARY);
        p.add(title, BorderLayout.NORTH);

        JPanel card = makeCard("Spend per Category");

        DefaultTableModel catModel = new DefaultTableModel(
            new String[]{"Category", "Total Spent (₹)", "% of Total"}, 0) {
            public boolean isCellEditable(int r, int c) { return false; }
        };

        JTable catTable = makeStyledTable(catModel);
        JScrollPane scroll = new JScrollPane(catTable);
        styleScrollPane(scroll);
        card.add(scroll, BorderLayout.CENTER);

        JButton refresh = makeSmallButton("🔄 Refresh", Theme.ACCENT);
        refresh.addActionListener(e -> {
            catModel.setRowCount(0);
            HashMap<String, Double> totals = catManager.getAllTotals();
            double grand = totals.values().stream().mapToDouble(Double::doubleValue).sum();
            for (String cat : totals.keySet()) {
                double val = totals.get(cat);
                double pct = grand > 0 ? (val / grand) * 100 : 0;
                catModel.addRow(new Object[]{
                    cat, String.format("%.2f", val), String.format("%.1f%%", pct)
                });
            }
        });

        JPanel south = new JPanel(new FlowLayout(FlowLayout.LEFT));
        south.setBackground(Theme.BG_DARK);
        south.add(refresh);

        p.add(card, BorderLayout.CENTER);
        p.add(south, BorderLayout.SOUTH);
        return p;
    }

    // ===================== BUDGET ALERTS =====================
    JPanel buildAlertsPanel() {
        JPanel p = new JPanel(new BorderLayout(0, 16));
        p.setBackground(Theme.BG_DARK);
        p.setBorder(new EmptyBorder(28, 28, 28, 28));

        JLabel title = new JLabel("Budget Alerts  (Max Heap)");
        title.setFont(Theme.FONT_TITLE);
        title.setForeground(Theme.TEXT_PRIMARY);
        p.add(title, BorderLayout.NORTH);

        // Input card
        JPanel inputCard = makeCard("Add Budget Limit");
        inputCard.setPreferredSize(new Dimension(340, 0));

        JComboBox<String> catBox = new JComboBox<>(
            new String[]{"Food","Travel","Shopping","Health","Education","Entertainment","Utilities","Other"});
        styleComboBox(catBox);

        JTextField limitField = makeInput("Monthly limit e.g. 5000");
        JTextField spentField = makeInput("Amount spent so far");

        JTextArea alertOutput = new JTextArea(8, 28);
        alertOutput.setFont(Theme.FONT_MONO);
        alertOutput.setBackground(Theme.BG_DARK);
        alertOutput.setForeground(Theme.ACCENT_GREEN);
        alertOutput.setEditable(false);
        alertOutput.setBorder(new EmptyBorder(8, 8, 8, 8));

        JButton addBtn = makeActionButton("Add Alert", Theme.ACCENT_ORANGE);
        addBtn.addActionListener(e -> {
            try {
                String cat   = (String) catBox.getSelectedItem();
                double limit = Double.parseDouble(limitField.getText().trim());
                double spent = Double.parseDouble(spentField.getText().trim());
                heap.addAlert(cat, limit, spent);
                limitField.setText("");
                spentField.setText("");
                showToast(p, "Alert added to heap!", Theme.ACCENT_ORANGE);
            } catch (Exception ex) {
                showToast(p, "Invalid numbers!", Theme.ACCENT_RED);
            }
        });

        JButton viewBtn = makeActionButton("View All Alerts", Theme.ACCENT);
        viewBtn.addActionListener(e -> {
            if (!heap.hasAlerts()) {
                alertOutput.setText("No alerts in heap.");
                return;
            }
            StringBuilder sb = new StringBuilder();
            PriorityQueue<ExpenseHeap.BudgetAlert> temp =
                new PriorityQueue<>(heap.alertQueue);
            int rank = 1;
            while (!temp.isEmpty()) {
                ExpenseHeap.BudgetAlert a = temp.poll();
                String warn = a.getUsagePercent() >= 90 ? " ⚠️ CRITICAL" :
                              a.getUsagePercent() >= 75 ? " ⚡ WARNING" : " ✅ OK";
                sb.append(rank++).append(". ").append(a).append(warn).append("\n");
            }
            alertOutput.setText(sb.toString());
        });

        JPanel form = new JPanel();
        form.setBackground(Theme.BG_CARD);
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.add(makeFormRow("Category", catBox));
        form.add(Box.createVerticalStrut(10));
        form.add(makeFormRow("Limit (₹)", limitField));
        form.add(Box.createVerticalStrut(10));
        form.add(makeFormRow("Spent (₹)", spentField));
        form.add(Box.createVerticalStrut(14));
        form.add(addBtn);
        form.add(Box.createVerticalStrut(8));
        form.add(viewBtn);

        inputCard.add(form, BorderLayout.CENTER);

        JPanel outputCard = makeCard("Alert Output (Priority Order)");
        JScrollPane scroll = new JScrollPane(alertOutput);
        styleScrollPane(scroll);
        outputCard.add(scroll, BorderLayout.CENTER);

        JPanel center = new JPanel(new BorderLayout(16, 0));
        center.setBackground(Theme.BG_DARK);
        center.add(inputCard, BorderLayout.WEST);
        center.add(outputCard, BorderLayout.CENTER);

        p.add(center, BorderLayout.CENTER);
        return p;
    }

    // ===================== GRAPH =====================
    JPanel buildGraphPanel() {
        JPanel p = new JPanel(new BorderLayout(0, 16));
        p.setBackground(Theme.BG_DARK);
        p.setBorder(new EmptyBorder(28, 28, 28, 28));

        JLabel title = new JLabel("Spending Flow Graph  (BFS / DFS)");
        title.setFont(Theme.FONT_TITLE);
        title.setForeground(Theme.TEXT_PRIMARY);
        p.add(title, BorderLayout.NORTH);

        JPanel inputCard = makeCard("Add Relation");
        inputCard.setPreferredSize(new Dimension(300, 0));

        JTextField fromField = makeInput("From category");
        JTextField toField   = makeInput("To category");

        JTextArea output = new JTextArea(10, 30);
        output.setFont(Theme.FONT_MONO);
        output.setBackground(Theme.BG_DARK);
        output.setForeground(Theme.ACCENT);
        output.setEditable(false);
        output.setBorder(new EmptyBorder(8, 8, 8, 8));

        JTextField startField = makeInput("Start node for traversal");

        JButton addRel  = makeActionButton("Add Relation",    Theme.ACCENT);
        JButton showG   = makeActionButton("Show Graph",      Theme.TEXT_MUTED);
        JButton bfsBtn  = makeActionButton("Run BFS",         Theme.ACCENT_GREEN);
        JButton dfsBtn  = makeActionButton("Run DFS",         Theme.ACCENT_ORANGE);

        addRel.addActionListener(e -> {
            String from = fromField.getText().trim();
            String to   = toField.getText().trim();
            if (!from.isEmpty() && !to.isEmpty()) {
                graph.addRelation(from, to);
                fromField.setText(""); toField.setText("");
                showToast(p, from + " → " + to + " added!", Theme.ACCENT);
            }
        });

        showG.addActionListener(e -> {
            StringBuilder sb = new StringBuilder("=== Adjacency List ===\n");
            for (String cat : graph.adjList.keySet()) {
                sb.append(cat).append(" → ").append(graph.adjList.get(cat)).append("\n");
            }
            output.setText(sb.toString());
        });

        bfsBtn.addActionListener(e -> {
            String start = startField.getText().trim();
            List<String> res = graph.bfs(start);
            output.setText("BFS from '" + start + "':\n" + res.toString());
        });

        dfsBtn.addActionListener(e -> {
            String start = startField.getText().trim();
            List<String> res = graph.dfs(start);
            output.setText("DFS from '" + start + "':\n" + res.toString());
        });

        JPanel form = new JPanel();
        form.setBackground(Theme.BG_CARD);
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.add(makeFormRow("From", fromField));
        form.add(Box.createVerticalStrut(10));
        form.add(makeFormRow("To",   toField));
        form.add(Box.createVerticalStrut(14));
        form.add(addRel);
        form.add(Box.createVerticalStrut(6));
        form.add(showG);
        form.add(Box.createVerticalStrut(16));
        form.add(makeFormRow("Start Node", startField));
        form.add(Box.createVerticalStrut(10));
        form.add(bfsBtn);
        form.add(Box.createVerticalStrut(6));
        form.add(dfsBtn);

        inputCard.add(form, BorderLayout.CENTER);

        JPanel outputCard = makeCard("Traversal Output");
        JScrollPane scroll = new JScrollPane(output);
        styleScrollPane(scroll);
        outputCard.add(scroll, BorderLayout.CENTER);

        JPanel center = new JPanel(new BorderLayout(16, 0));
        center.setBackground(Theme.BG_DARK);
        center.add(inputCard, BorderLayout.WEST);
        center.add(outputCard, BorderLayout.CENTER);

        p.add(center, BorderLayout.CENTER);
        return p;
    }

    // ===================== BST SEARCH =====================
    JPanel buildBSTPanel() {
        JPanel p = new JPanel(new BorderLayout(0, 16));
        p.setBackground(Theme.BG_DARK);
        p.setBorder(new EmptyBorder(28, 28, 28, 28));

        JLabel title = new JLabel("BST Date Search");
        title.setFont(Theme.FONT_TITLE);
        title.setForeground(Theme.TEXT_PRIMARY);
        p.add(title, BorderLayout.NORTH);

        JPanel card = makeCard("Search Expense by Date (Binary Search Tree)");

        JTextField dateField = makeInput("Enter date YYYY-MM-DD");
        JTextArea result = new JTextArea(6, 40);
        result.setFont(Theme.FONT_MONO);
        result.setBackground(Theme.BG_DARK);
        result.setForeground(Theme.ACCENT_GREEN);
        result.setEditable(false);
        result.setBorder(new EmptyBorder(8, 8, 8, 8));

        JButton searchBtn  = makeActionButton("🔍  Search by Date", Theme.ACCENT);
        JButton inorderBtn = makeActionButton("📋  Inorder (All Sorted)", Theme.ACCENT_GREEN);

        searchBtn.addActionListener(e -> {
            try {
                LocalDate date = LocalDate.parse(dateField.getText().trim());
                Expense found = bst.search(date);
                result.setText(found != null
                    ? "Found:\n" + found.toString()
                    : "No expense found for: " + date);
            } catch (Exception ex) {
                result.setText("Invalid date format. Use YYYY-MM-DD");
            }
        });

        inorderBtn.addActionListener(e -> {
            List<Expense> sorted = bst.inorder();
            if (sorted.isEmpty()) {
                result.setText("No expenses in BST yet.");
                return;
            }
            StringBuilder sb = new StringBuilder("Inorder (chronological):\n\n");
            for (Expense exp : sorted) {
                sb.append(exp.toString()).append("\n");
            }
            result.setText(sb.toString());
        });

        JPanel form = new JPanel();
        form.setBackground(Theme.BG_CARD);
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.add(makeFormRow("Date", dateField));
        form.add(Box.createVerticalStrut(12));
        form.add(searchBtn);
        form.add(Box.createVerticalStrut(6));
        form.add(inorderBtn);
        form.add(Box.createVerticalStrut(16));
        form.add(new JScrollPane(result));

        card.add(form, BorderLayout.CENTER);
        p.add(card, BorderLayout.CENTER);
        return p;
    }

    // ===================== UNDO / REDO =====================
    JPanel buildUndoPanel() {
        JPanel p = new JPanel(new BorderLayout(0, 16));
        p.setBackground(Theme.BG_DARK);
        p.setBorder(new EmptyBorder(28, 28, 28, 28));

        JLabel title = new JLabel("Undo / Redo  (Stack)");
        title.setFont(Theme.FONT_TITLE);
        title.setForeground(Theme.TEXT_PRIMARY);
        p.add(title, BorderLayout.NORTH);

        JPanel card = makeCard("Stack Operations");

        JTextArea log = new JTextArea(10, 40);
        log.setFont(Theme.FONT_MONO);
        log.setBackground(Theme.BG_DARK);
        log.setForeground(Theme.TEXT_PRIMARY);
        log.setEditable(false);
        log.setBorder(new EmptyBorder(8, 8, 8, 8));

        JButton undoBtn = makeActionButton("↩️  Undo Last",  Theme.ACCENT_ORANGE);
        JButton redoBtn = makeActionButton("↪️  Redo Last",  Theme.ACCENT_GREEN);

        undoBtn.addActionListener(e -> {
            Expense exp = expStack.undo();
            if (exp != null) {
                log.append("UNDONE: " + exp.toString() + "\n");
            } else {
                log.append("Nothing to undo.\n");
            }
        });

        redoBtn.addActionListener(e -> {
            Expense exp = expStack.redo();
            if (exp != null) {
                log.append("REDONE: " + exp.toString() + "\n");
            } else {
                log.append("Nothing to redo.\n");
            }
        });

        JPanel btnRow = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 0));
        btnRow.setBackground(Theme.BG_CARD);
        btnRow.add(undoBtn);
        btnRow.add(redoBtn);

        JPanel form = new JPanel(new BorderLayout(0, 12));
        form.setBackground(Theme.BG_CARD);
        form.add(btnRow, BorderLayout.NORTH);
        form.add(new JScrollPane(log), BorderLayout.CENTER);

        card.add(form, BorderLayout.CENTER);
        p.add(card, BorderLayout.CENTER);
        return p;
    }

    // ===================== HELPERS =====================

    // Stat card — returns the value label so it can be updated
    JLabel makeStatCard(String label, String value, Color accent) {
        JPanel card = new JPanel(new BorderLayout());
        card.setBackground(Theme.BG_CARD);
        card.setBorder(new CompoundBorder(
            new LineBorder(Theme.BORDER, 1, true),
            new EmptyBorder(20, 20, 20, 20)
        ));

        JLabel top = new JLabel(label);
        top.setFont(Theme.FONT_SMALL);
        top.setForeground(Theme.TEXT_MUTED);

        JLabel val = new JLabel(value);
        val.setFont(new Font("Segoe UI", Font.BOLD, 26));
        val.setForeground(accent);

        JPanel accent_line = new JPanel();
        accent_line.setBackground(accent);
        accent_line.setPreferredSize(new Dimension(0, 3));

        card.add(accent_line, BorderLayout.NORTH);
        card.add(top, BorderLayout.CENTER);
        card.add(val, BorderLayout.SOUTH);
        return val;
    }

    JPanel makeCard(String header) {
        JPanel card = new JPanel(new BorderLayout(0, 12));
        card.setBackground(Theme.BG_CARD);
        card.setBorder(new CompoundBorder(
            new LineBorder(Theme.BORDER, 1, true),
            new EmptyBorder(20, 20, 20, 20)
        ));

        JLabel h = new JLabel(header);
        h.setFont(Theme.FONT_HEADER);
        h.setForeground(Theme.TEXT_MUTED);
        h.setBorder(new MatteBorder(0, 0, 1, 0, Theme.BORDER));
        card.add(h, BorderLayout.NORTH);
        return card;
    }

    JTable makeStyledTable(DefaultTableModel model) {
        JTable table = new JTable(model);
        table.setBackground(Theme.BG_CARD);
        table.setForeground(Theme.TEXT_PRIMARY);
        table.setFont(Theme.FONT_BODY);
        table.setRowHeight(36);
        table.setShowGrid(false);
        table.setIntercellSpacing(new Dimension(0, 0));
        table.getTableHeader().setBackground(Theme.BG_SIDEBAR);
        table.getTableHeader().setForeground(Theme.TEXT_MUTED);
        table.getTableHeader().setFont(Theme.FONT_SMALL);
        table.getTableHeader().setBorder(new MatteBorder(0, 0, 1, 0, Theme.BORDER));
        table.setSelectionBackground(new Color(88, 166, 255, 40));
        table.setSelectionForeground(Theme.TEXT_PRIMARY);

        // alternating row colors
        table.setDefaultRenderer(Object.class, new DefaultTableCellRenderer() {
            public Component getTableCellRendererComponent(JTable t, Object v,
                    boolean sel, boolean foc, int row, int col) {
                super.getTableCellRendererComponent(t, v, sel, foc, row, col);
                setBackground(sel ? new Color(88, 166, 255, 40) :
                              row % 2 == 0 ? Theme.BG_CARD : Theme.BG_DARK);
                setForeground(Theme.TEXT_PRIMARY);
                setFont(Theme.FONT_BODY);
                setBorder(new EmptyBorder(0, 12, 0, 12));
                return this;
            }
        });
        return table;
    }

    void styleScrollPane(JScrollPane sp) {
        sp.setBorder(BorderFactory.createEmptyBorder());
        sp.getViewport().setBackground(Theme.BG_CARD);
        sp.setBackground(Theme.BG_CARD);
    }

    JTextField makeInput(String placeholder) {
        JTextField f = new JTextField(20);
        f.setFont(Theme.FONT_BODY);
        f.setBackground(Theme.BG_DARK);
        f.setForeground(Theme.TEXT_PRIMARY);
        f.setCaretColor(Theme.ACCENT);
        f.setBorder(new CompoundBorder(
            new LineBorder(Theme.BORDER, 1, true),
            new EmptyBorder(8, 12, 8, 12)
        ));
        f.setMaximumSize(new Dimension(Integer.MAX_VALUE, 40));
        f.setAlignmentX(Component.LEFT_ALIGNMENT);

        // Placeholder
        f.setForeground(Theme.TEXT_MUTED);
        f.setText(placeholder);
        f.addFocusListener(new FocusAdapter() {
            public void focusGained(FocusEvent e) {
                if (f.getText().equals(placeholder)) {
                    f.setText("");
                    f.setForeground(Theme.TEXT_PRIMARY);
                }
            }
            public void focusLost(FocusEvent e) {
                if (f.getText().isEmpty()) {
                    f.setForeground(Theme.TEXT_MUTED);
                    f.setText(placeholder);
                }
            }
        });
        return f;
    }

    void styleComboBox(JComboBox<?> box) {
        box.setBackground(Theme.BG_DARK);
        box.setForeground(Theme.TEXT_PRIMARY);
        box.setFont(Theme.FONT_BODY);
        box.setBorder(new LineBorder(Theme.BORDER, 1, true));
        box.setMaximumSize(new Dimension(Integer.MAX_VALUE, 40));
        box.setAlignmentX(Component.LEFT_ALIGNMENT);
    }

    JPanel makeFormRow(String label, JComponent field) {
        JPanel row = new JPanel();
        row.setBackground(Theme.BG_CARD);
        row.setLayout(new BoxLayout(row, BoxLayout.Y_AXIS));
        row.setAlignmentX(Component.LEFT_ALIGNMENT);

        JLabel lbl = new JLabel(label);
        lbl.setFont(Theme.FONT_SMALL);
        lbl.setForeground(Theme.TEXT_MUTED);
        lbl.setAlignmentX(Component.LEFT_ALIGNMENT);

        field.setAlignmentX(Component.LEFT_ALIGNMENT);
        row.add(lbl);
        row.add(Box.createVerticalStrut(4));
        row.add(field);
        return row;
    }

    JButton makeActionButton(String text, Color color) {
        JButton b = new JButton(text) {
            protected void paintComponent(Graphics g) {
                Graphics2D g2 = (Graphics2D) g;
                g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                Color c = getModel().isPressed() ? color.darker() :
                          getModel().isRollover() ? color.brighter() : color;
                g2.setColor(new Color(c.getRed(), c.getGreen(), c.getBlue(), 30));
                g2.fillRoundRect(0, 0, getWidth(), getHeight(), 8, 8);
                g2.setColor(c);
                g2.setStroke(new BasicStroke(1.2f));
                g2.drawRoundRect(0, 0, getWidth() - 1, getHeight() - 1, 8, 8);
                g2.setFont(getFont());
                g2.setColor(c);
                FontMetrics fm = g2.getFontMetrics();
                int x = (getWidth() - fm.stringWidth(getText())) / 2;
                int y = (getHeight() + fm.getAscent() - fm.getDescent()) / 2;
                g2.drawString(getText(), x, y);
            }
        };
        b.setFont(Theme.FONT_BODY);
        b.setContentAreaFilled(false);
        b.setBorderPainted(false);
        b.setFocusPainted(false);
        b.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        b.setPreferredSize(new Dimension(200, 38));
        b.setMaximumSize(new Dimension(Integer.MAX_VALUE, 38));
        b.setAlignmentX(Component.LEFT_ALIGNMENT);
        return b;
    }

    JButton makeSmallButton(String text, Color color) {
        JButton b = makeActionButton(text, color);
        b.setPreferredSize(new Dimension(140, 32));
        b.setMaximumSize(new Dimension(160, 32));
        b.setFont(Theme.FONT_SMALL);
        return b;
    }

    void refreshStats() {
        double total = catManager.getAllTotals().values()
                       .stream().mapToDouble(Double::doubleValue).sum();
        totalLabel.setText("₹" + String.format("%.2f", total));
        countLabel.setText(String.valueOf(tableModel.getRowCount()));
        String top = catManager.getTopCategory();
        topCatLabel.setText(top != null ? top : "—");
    }

    void refreshTableWith(List<Expense> list) {
        tableModel.setRowCount(0);
        for (Expense e : list) {
            tableModel.addRow(new Object[]{
                e.getId(), e.category, "₹" + e.amount, e.date, e.note
            });
        }
    }

    void showToast(JPanel parent, String message, Color color) {
        JWindow toast = new JWindow(this);
        JLabel label = new JLabel("  " + message + "  ");
        label.setFont(Theme.FONT_BODY);
        label.setForeground(Color.WHITE);
        label.setBackground(color.darker());
        label.setOpaque(true);
        label.setBorder(new EmptyBorder(10, 16, 10, 16));
        toast.add(label);
        toast.pack();

        // Position bottom center of window
        int x = getX() + (getWidth() - toast.getWidth()) / 2;
        int y = getY() + getHeight() - 80;
        toast.setLocation(x, y);
        toast.setVisible(true);

        // Auto close after 2s
        new Timer(2000, e -> toast.dispose()).start();
    }
}