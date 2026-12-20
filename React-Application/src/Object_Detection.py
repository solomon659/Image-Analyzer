from ultralytics import YOLO

# Load a small pretrained model. It downloads the weights on first run.
model = YOLO("yolo26n.pt")

# Run inference on the image.
results = model("dog.jpg")
result = results[0]

# Print each detected class and its confidence score.
if len(result.boxes) == 0:
    print("No objects detected.")
else:
    print("Detected objects:")
    for box in result.boxes:
        class_id = int(box.cls[0])
        class_name = result.names[class_id]
        confidence = float(box.conf[0])
        print(f"{class_name}: {confidence:.2f}")

# Display the image with bounding boxes and labels.
result.show()