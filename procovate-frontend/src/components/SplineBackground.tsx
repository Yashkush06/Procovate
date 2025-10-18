const SplineBackground = () => {
  return (
    <div className="fixed inset-0 w-full h-full -z-10 opacity-40">
      <iframe 
        src='https://my.spline.design/worldplanet-41vDZoRUdqsunWtln4G5aNAi/' 
        frameBorder='0' 
        width='100%' 
        height='100%'
        className="pointer-events-none"
        title="3D Planet Background"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-transparent to-background/80 pointer-events-none" />
    </div>
  );
};

export default SplineBackground;
