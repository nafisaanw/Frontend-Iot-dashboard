function ImageWidget({
  title,
  image,
  label,
  confidence
}) {
  
  const handleImageError = (e)=>{
    e.target.style.display = "none";
  };

  return (
    <div className="widget image-widget">
      <h3>
        {title || "AI Classification"}
      </h3>

      {
        image ?
        <img
          src={image}
          alt={
            label || "AI Result"
          }
          className="ai-image"
          onError={handleImageError}
        />

        :

        <div className="image-placeholder">
          <p>
            Waiting AI image...
          </p>
        </div>
      }

      {
        label &&
        <p>
          Result:
          <b>
            {" "}{label}
          </b>
        </p>
      }

      {
        confidence !== undefined &&
        confidence !== null &&
        <p>
          Confidence:
          <b>
            {" "}{confidence}%
          </b>
        </p>
      }

    </div>

  );

}

export default ImageWidget;