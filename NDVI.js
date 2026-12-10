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

Object.keys(cityConfigs).forEach(function(cityName) {
  var roi = cityConfigs[cityName];
  Map.addLayer(roi, {color: 'red', opacity: 0.3}, cityName + ' Boundary');
});
Map.setCenter(0, 20, 2);

var assetRoot = "your_project_id"; 
var modis = ee.ImageCollection("MODIS/061/MOD13A2").select('NDVI');

Object.keys(cityConfigs).forEach(function(cityName) {
  var roi = cityConfigs[cityName]; 

  [2020, 2021, 2022, 2023, 2024].forEach(function(year) {
    var startDate = ee.Date.fromYMD(year, 1, 1);
    var nextYearDate = ee.Date.fromYMD(year + 1, 1, 1); 
    
    var yearCol = modis.filterDate(startDate, nextYearDate)
      .map(function(img) { 
        return img.multiply(0.0001).copyProperties(img, ['system:time_start']); 
      });
    
    var maxImg = yearCol.max().rename('NDVI_max');
    var minImg = yearCol.min().rename('NDVI_min');

    var extendedCol = modis.filterDate(startDate.advance(-20, 'day'), nextYearDate.advance(20, 'day'))
      .map(function(img) { 
        return img.multiply(0.0001).copyProperties(img, ['system:time_start']); 
      });

    var daysInYear = nextYearDate.difference(startDate, 'day');
    var dailyDates = ee.List.sequence(0, daysInYear.subtract(1)); 

    var dailyImagesList = dailyDates.map(function(dayOffset) {
      var targetDate = startDate.advance(dayOffset, 'day');
      
      var closestImg = extendedCol.map(function(img) {
        var diff = ee.Number(img.get('system:time_start')).subtract(targetDate.millis()).abs();
        return img.set('time_diff', diff);
      }).sort('time_diff').first();
      
      var bandName = ee.String('NDVI_').cat(targetDate.format('yyyy_MM_dd'));
      return closestImg.rename(bandName);
    });

    var dailyBands = ee.ImageCollection.fromImages(dailyImagesList).toBands();
    
    var cleanBandNames = dailyImagesList.map(function(img) { 
      return ee.Image(img).bandNames().get(0); 
    });
    dailyBands = dailyBands.rename(cleanBandNames);

    var finalStack = maxImg.addBands(minImg).addBands(dailyBands).clip(roi);

    var exportId =cityName + '_' + year + '_NDVI';

    Export.image.toAsset({
      image: finalStack,
      description: 'Export_' + exportId,
      assetId: assetRoot + exportId,
      region: roi.bounds(), 
      crs: 'EPSG:4326',     
      scale: 1000,
      maxPixels: 1e13
    });
  });
});

print('运行任务即可。');