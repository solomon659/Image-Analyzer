import cv2

# Read the image from the project folder.
image = cv2.imread("dog.jpg")

if image is None:
    print("Could not read dog.jpg. Check that it is in the project folder.")
else:
    # Convert the color image to grayscale.
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    # Reduce width and height to half their original size.
    resized = cv2.resize(gray, None, fx=0.5, fy=0.5)

    # Smooth the resized image with a 5-by-5 Gaussian blur.
    blurred = cv2.GaussianBlur(resized, (5, 5), 0)

    # Save the result as a new image file.
    saved = cv2.imwrite("dog_processed.jpg", blurred)

    if saved:
        print("Saved processed image as dog_processed.jpg")
    else:
        print("Could not save the processed image.")