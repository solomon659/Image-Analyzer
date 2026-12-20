import cv2

image = cv2.imread("dog.jpg")

if image is None:
    print("Could not read dog.jpg. Check that it is in this project folder.")
else:
    height, width, channels = image.shape

    print(f"Width: {width} pixels")
    print(f"Height: {height} pixels")
    print(f"Color channels: {channels}")

    cv2.imshow("Dog image", image)
    cv2.waitKey(0)
    cv2.destroyAllWindows()