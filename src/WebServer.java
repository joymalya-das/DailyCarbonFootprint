import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class WebServer {

    public static void main(String[] args) throws IOException {

        int port = Integer.parseInt(
                System.getenv().getOrDefault("PORT", "8080"));

        HttpServer server = HttpServer.create(
                new InetSocketAddress("0.0.0.0", port), 0);

        // Website files
        server.createContext("/", WebServer::serveWebsite);

        // Carbon calculation API
        server.createContext("/calculate", WebServer::calculate);

        server.start();

        System.out.println("==================================");
        System.out.println(" Carbon Footprint Web Server");
        System.out.println("==================================");
        System.out.println("Website: http://localhost:" + port);
        System.out.println("Listening on port: " + port);
        System.out.println("Press Ctrl+C to stop the server.");
    }

    // Serve HTML, CSS and JavaScript files
    private static void serveWebsite(HttpExchange exchange)
            throws IOException {

        if (!exchange.getRequestMethod().equals("GET")) {
            sendResponse(exchange, 405,
                    "Method Not Allowed", "text/plain");
            return;
        }

        String path = exchange.getRequestURI().getPath();

        if (path.equals("/")) {
            path = "/index.html";
        }

        String fileName;

        switch (path) {
            case "/index.html":
                fileName = "index.html";
                break;

            case "/style.css":
                fileName = "style.css";
                break;

            case "/script.js":
                fileName = "script.js";
                break;

            default:
                sendResponse(exchange, 404,
                        "File Not Found", "text/plain");
                return;
        }

        Path filePath = resolveWebFile(fileName);

        if (filePath == null || !Files.exists(filePath)) {
            sendResponse(exchange, 404,
                    "Website file not found: " + fileName,
                    "text/plain");
            return;
        }

        String contentType = "text/html; charset=UTF-8";

        if (fileName.endsWith(".css")) {
            contentType = "text/css; charset=UTF-8";
        } else if (fileName.endsWith(".js")) {
            contentType = "application/javascript; charset=UTF-8";
        }

        byte[] content = Files.readAllBytes(filePath);

        exchange.getResponseHeaders().set(
                "Content-Type", contentType);

        exchange.sendResponseHeaders(200, content.length);

        try (OutputStream os = exchange.getResponseBody()) {
            os.write(content);
        }
    }

    // Resolve web/<fileName> whether running from DailyCarbonFootprint or repo root
    private static Path resolveWebFile(String fileName) {
        Path directPath = Paths.get("web", fileName);
        if (Files.exists(directPath)) {
            return directPath;
        }

        Path nestedPath = Paths.get("DailyCarbonFootprint", "web", fileName);
        if (Files.exists(nestedPath)) {
            return nestedPath;
        }

        return null;
    }

    // Receive website data and calculate using OOP classes
    private static void calculate(HttpExchange exchange)
            throws IOException {

        if (!exchange.getRequestMethod().equals("POST")) {
            sendResponse(exchange, 405,
                    "{\"error\":\"POST required\"}",
                    "application/json");
            return;
        }

        try {

            String body = new String(
                    exchange.getRequestBody().readAllBytes(),
                    StandardCharsets.UTF_8);

            Map<String, String> data = parseForm(body);

            double car = getNumber(data, "car");
            double bike = getNumber(data, "bike");
            double bus = getNumber(data, "bus");
            double electricity = getNumber(data, "electricity");

            String diet = data.get("diet");
            String waste = data.get("waste");

            // Use existing OOP classes
            CarbonFootprintCalculator calculator =
                    new CarbonFootprintCalculator();

            calculator.addSource(new Car(car));
            calculator.addSource(new Bike(bike));
            calculator.addSource(new Bus(bus));

            calculator.addSource(
                    new Electricity(electricity));

            calculator.addSource(new Food(diet));

            calculator.addSource(new Lifestyle(waste));

            // Category-wise calculations
            double carEmission =
                    calculator.getCategoryEmission("Car");

            double bikeEmission =
                    calculator.getCategoryEmission("Motorcycle");

            double busEmission =
                    calculator.getCategoryEmission("Bus");

            double electricityEmission =
                    calculator.getCategoryEmission("Electricity");

            double foodEmission =
                    calculator.getCategoryEmission("Food");

            double lifestyleEmission =
                    calculator.getCategoryEmission(
                            "Lifestyle and Waste");

            double total =
                    calculator.calculateTotalEmission();

            String assessment;

            if (total < 3) {
                assessment = "Low";
            } else if (total < 7) {
                assessment = "Moderate";
            } else {
                assessment = "High";
            }

            String json = String.format(
                    Locale.US,
                    "{\"car\":%.3f,\"bike\":%.3f,"
                    + "\"bus\":%.3f,\"electricity\":%.3f,"
                    + "\"food\":%.3f,\"lifestyle\":%.3f,"
                    + "\"total\":%.3f,\"assessment\":\"%s\"}",
                    carEmission,
                    bikeEmission,
                    busEmission,
                    electricityEmission,
                    foodEmission,
                    lifestyleEmission,
                    total,
                    assessment
            );

            sendResponse(exchange, 200,
                    json, "application/json");

        } catch (IllegalArgumentException e) {

            sendResponse(exchange, 400,
                    "{\"error\":\"Invalid input. Please check your values.\"}",
                    "application/json");

        } catch (Exception e) {

            sendResponse(exchange, 500,
                    "{\"error\":\"Calculation failed.\"}",
                    "application/json");

            e.printStackTrace();
        }
    }

    // Convert form data into a map
    private static Map<String, String> parseForm(String body) {

        Map<String, String> data = new HashMap<>();

        if (body == null || body.isEmpty()) {
            return data;
        }

        for (String pair : body.split("&")) {

            String[] parts = pair.split("=", 2);

            String key = URLDecoder.decode(
                    parts[0], StandardCharsets.UTF_8);

            String value = parts.length > 1
                    ? URLDecoder.decode(
                            parts[1], StandardCharsets.UTF_8)
                    : "";

            data.put(key, value);
        }

        return data;
    }

    // Validate numerical input
    private static double getNumber(
            Map<String, String> data, String key) {

        try {

            String raw = data.get(key);
            if (raw == null) {
                throw new IllegalArgumentException(
                        "Missing input: " + key);
            }

            double value = Double.parseDouble(raw.trim());

            if (!Double.isFinite(value) || value < 0) {
                throw new IllegalArgumentException(
                        "Invalid value: " + key);
            }

            return value;

        } catch (Exception e) {

            throw new IllegalArgumentException(
                    "Invalid input: " + key);
        }
    }

    // Send HTTP response
    private static void sendResponse(
            HttpExchange exchange,
            int status,
            String response,
            String contentType) throws IOException {

        byte[] bytes = response.getBytes(
                StandardCharsets.UTF_8);

        exchange.getResponseHeaders().set(
                "Content-Type", contentType);

        exchange.sendResponseHeaders(status, bytes.length);

        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }
}