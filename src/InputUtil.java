
import java.util.Scanner;

public class InputUtil {

    private static final Scanner scanner =
            new Scanner(System.in);

    public static double getDouble(String message) {

        while (true) {

            System.out.print(message);

            if (scanner.hasNextDouble()) {

                double value = scanner.nextDouble();

                if (value >= 0) {
                    return value;
                }

                System.out.println(
                    "Please enter a non-negative value."
                );

            } else {

                System.out.println(
                    "Invalid input! Enter a number."
                );

                scanner.next();
            }
        }
    }

    public static int getInt(String message) {

        while (true) {

            System.out.print(message);

            if (scanner.hasNextInt()) {

                int value = scanner.nextInt();

                if (value >= 0) {
                    return value;
                }

                System.out.println(
                    "Please enter a non-negative number."
                );

            } else {

                System.out.println(
                    "Invalid input! Enter an integer."
                );

                scanner.next();
            }
        }
    }

    public static String getString(String message) {

        System.out.print(message);

        return scanner.next().trim();
    }
}
