import base64

import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["POST"],
    allow_headers=["*"],
)

model = YOLO("yolo26n.pt")


@app.get("/")
def welcome():
    return {"message": "Welcome to my image analyzer!"}


@app.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    contents = await file.read()
    image_bytes = np.frombuffer(contents, dtype=np.uint8)
    image = cv2.imdecode(image_bytes, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid image.",
        )

    height, width, channels = image.shape

    return {
        "filename": file.filename,
        "width": width,
        "height": height,
        "channels": channels,
    }


@app.post("/detect")
async def detect_image(file: UploadFile = File(...)):
    contents = await file.read()
    image_bytes = np.frombuffer(contents, dtype=np.uint8)
    image = cv2.imdecode(image_bytes, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid image.",
        )

    height, width, channels = image.shape
    result = model(image)[0]
    detections = []

    for box in result.boxes:
        class_id = int(box.cls[0])
        detections.append(
            {
                "name": result.names[class_id],
                "confidence": float(box.conf[0]),
            }
        )

    annotated_image = result.plot()
    success, encoded_image = cv2.imencode(".jpg", annotated_image)

    if not success:
        raise HTTPException(
            status_code=500,
            detail="Could not prepare the detection image.",
        )

    image_base64 = base64.b64encode(encoded_image.tobytes()).decode("utf-8")

    return {
        "filename": file.filename,
        "width": width,
        "height": height,
        "channels": channels,
        "total_objects": len(detections),
        "detections": detections,
        "annotated_image": f"data:image/jpeg;base64,{image_base64}",
    }