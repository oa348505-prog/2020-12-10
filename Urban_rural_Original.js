var assetPath = 'your_project_id'; 
var elevation = ee.Image("NASA/NASADEM_HGT/001").select('elevation');

var startYear = 2020;
var endYear = 2024;
var years = ee.List.sequence(startYear, endYear).getInfo();

var getModisLC = function(year) {
  var collection = ee.ImageCollection("MODIS/061/MCD12Q1")
    .filterDate(year + '-01-01', year + '-12-31');
  
  return ee.Image(ee.Algorithms.If(
    collection.size().gt(0),
    collection.first(),
    ee.ImageCollection("MODIS/061/MCD12Q1")
      .filterDate((year-1) + '-01-01', (year-1) + '-12-31')
      .first()
  )).select('LC_Type1')
    .reproject({crs: 'EPSG:4326', scale: 1000}); 
};

var cityConfigs = {
  'Shanghai': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([121.4737, 31.2304])).filter(ee.Filter.eq('ADM0_NAME', 'China')).first().geometry(),
  'Tokyo': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([139.767, 35.681])).filter(ee.Filter.eq('ADM0_NAME', 'Japan')).first().geometry().intersection(ee.Geometry.Rectangle([138.8, 35.4, 140.0, 36.0])),
  'London': ee.Geometry.Polygon([[[-0.11, 51.66], [-0.24, 51.66], [-0.35, 51.60], [-0.48, 51.56], [-0.51, 51.46], [-0.42, 51.35], [-0.30, 51.30], [-0.15, 51.28], [0.05, 51.28], [0.15, 51.34], [0.33, 51.48], [0.28, 51.58], [0.18, 51.66], [0.03, 51.69]]], null, false),
  'Lima': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Peru'), ee.Filter.eq('ADM1_NAME', 'Lima'), ee.Filter.eq('ADM2_NAME', 'Lima'))).geometry(),
  'Beijing': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([116.4074, 39.9042])).filter(ee.Filter.eq('ADM0_NAME', 'China')).first().geometry(),
  'SaoPaulo': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM1_NAME', 'Sao Paulo'), ee.Filter.eq('ADM2_NAME', 'Sao Paulo'))).geometry(),
  'SaintPetersburg': ee.FeatureCollection("WM/geoLab/geoBoundaries/600/ADM1").filter(ee.Filter.eq('shapeGroup', 'RUS')).filterBounds(ee.Geometry.Point([30.3158, 59.9343])).first().geometry(),
  'Melbourne': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([144.9631, -37.8136])).filter(ee.Filter.eq('ADM0_NAME', 'Australia')).first().geometry(),
  'MexicoCity': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.eq('ADM0_NAME', 'Mexico')).filter(ee.Filter.or(ee.Filter.eq('ADM1_NAME', 'Distrito Federal'), ee.Filter.eq('ADM1_NAME', 'Ciudad de Mexico'))).geometry(),
  'Toronto': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([-79.3871, 43.6426])).filter(ee.Filter.eq('ADM0_NAME', 'Canada')).first().geometry(),
  'Stockholm': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Sweden'), ee.Filter.stringContains('ADM2_NAME', 'Stockholm'))).geometry(), 
  'Paris': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'France'), ee.Filter.eq('ADM2_NAME', 'Paris'))).geometry(),
  'BuenosAires': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.eq('ADM0_NAME', 'Argentina')).filterBounds(ee.Geometry.Point([-58.44, -34.61])).map(function(f) { return f.set('area', f.geometry().area()); }).sort('area').first().geometry(),
  'CapeTown': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([18.4241, -33.9249])).filter(ee.Filter.eq('ADM0_NAME', 'South Africa')).first().geometry(),
  'Cairo': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([31.2357, 30.0444])).filter(ee.Filter.eq('ADM0_NAME', 'Egypt')).first().geometry(),
  'Singapore': ee.FeatureCollection("FAO/GAUL/2015/level0").filter(ee.Filter.eq('ADM0_NAME', 'Singapore')).geometry(),
  'NewDelhi': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'India'), ee.Filter.eq('ADM1_NAME', 'Delhi'))).geometry(),
  'LosAngeles': ee.FeatureCollection("TIGER/2018/Counties").filter(ee.Filter.and(ee.Filter.eq('STATEFP', '06'), ee.Filter.eq('NAME', 'Los Angeles'))).geometry(),
  'Johannesburg': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.eq('ADM0_NAME', 'South Africa')).filter(ee.Filter.eq('ADM1_NAME', 'Gauteng')).filter(ee.Filter.stringContains('ADM2_NAME', 'Johannesburg')).geometry(),
  'NewYork': ee.FeatureCollection("TIGER/2018/Counties").filter(ee.Filter.eq('STATEFP', '36')).filter(ee.Filter.inList('NAME', ['New York', 'Kings', 'Queens', 'Bronx', 'Richmond'])).geometry(),
  'Darwin': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([130.8456, -12.4634])).filter(ee.Filter.eq('ADM0_NAME', 'Australia')).first().geometry(),
  'Dubai': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'United Arab Emirates'), ee.Filter.eq('ADM1_NAME', 'Dubai'))).geometry(),
  'Athens': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Greece'), ee.Filter.eq('ADM1_NAME', 'Attiki'))).geometry(),
  'Jakarta': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([106.827, -6.175])).filter(ee.Filter.eq('ADM0_NAME', 'Indonesia')).first().geometry().intersection(ee.Geometry.Rectangle([106.60, -6.40, 107.00, -6.00]))
};

var cityNames = Object.keys(cityConfigs);

cityNames.forEach(function(cityName) {
  var roi = cityConfigs[cityName];
  
  years.forEach(function(year) {

    var lstImage = ee.Image(assetPath + cityName + '_' + year + '_Original_LST');
    
    var pctUrban = ee.Image(assetPath + 'global_PCT_URBAN')
      .select('b1')
      .reproject({
        crs: 'EPSG:4326', 
        scale: 1000
      });

    var modisLC = getModisLC(year);

    var urbanMask = modisLC.eq(13)
      .and(pctUrban.gt(0.3))
      .clip(roi);

    var ruralClasses = [1,2,3,4,5,6,7,8,9,10,11,12,14,16];
    var isRuralLC = modisLC.remap(ruralClasses, ee.List.repeat(1, ruralClasses.length), 0).eq(1);
    
    var ruralMaskBase = isRuralLC
      .and(pctUrban.lt(0.2))
      .and(modisLC.neq(15))
      .and(modisLC.neq(17));

    var urbanElevStats = elevation.updateMask(urbanMask).reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: roi,
      scale: 1000,
      maxPixels: 1e9
    });

    var urbanMeanElev = urbanElevStats.getNumber('elevation');

    var meanElev = ee.Algorithms.If(
      urbanMeanElev,
      urbanMeanElev,
      elevation.reduceRegion({
        reducer: ee.Reducer.mean(),
        geometry: roi,
        scale: 1000,
        maxPixels: 1e9
      }).getNumber('elevation')
    );

    var finalRuralMask = ruralMaskBase.and(
      elevation.subtract(ee.Number(meanElev)).abs().lte(300)
    ).clip(roi);

    var urbanLSTImage = lstImage.updateMask(urbanMask)
      .rename(lstImage.bandNames().map(function(n){ return ee.String('U_').cat(n) }));
      
    var ruralLSTImage = lstImage.updateMask(finalRuralMask)
      .rename(lstImage.bandNames().map(function(n){ return ee.String('R_').cat(n) }));

    Export.image.toAsset({
      image: urbanLSTImage,
      description: cityName + '_' + year + '_Urban_Original',
      assetId: assetPath + cityName + '_' + year + '_Urban_Original',
      region: roi,
      scale: 1000,
      crs: 'EPSG:4326',
      maxPixels: 1e13
    });

    Export.image.toAsset({
      image: ruralLSTImage,
      description: cityName + '_' + year + '_Rural_Original',
      assetId: assetPath + cityName + '_' + year + '_Rural_Original',
      region: roi,
      scale: 1000,
      crs: 'EPSG:4326',
      maxPixels: 1e13
    });
  });
});

print('请前往 Tasks 面板手动点击 Run 启动导出任务');