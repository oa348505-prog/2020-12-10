var targetYears = [2020, 2021, 2022, 2023, 2024]; 
var assetRoot = "your_project_id"; 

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

function getBandNameCandidates(date, prefix) {
  var d = ee.Date(date);
  var y = d.get('year'); var m = d.get('month'); var day = d.get('day');
  var fmt1 = ee.String(prefix).cat('_').cat(ee.Number(y).format('%04d')).cat('_').cat(ee.Number(m).format('%02d')).cat('_').cat(ee.Number(day).format('%02d'));
  var fmt2 = ee.String(prefix).cat('_').cat(ee.Number(y).format('%04d')).cat('_').cat(ee.Number(m).format('%d')).cat('_').cat(ee.Number(day).format('%d'));
  var fmt3 = ee.String('L_').cat(ee.Number(y).format('%04d')).cat('_').cat(ee.Number(m).format('%02d')).cat('_').cat(ee.Number(day).format('%02d')).cat('_LST_Day_1km');
  return ee.List([fmt1, fmt2, fmt3]);
}
var allMatchedImagesList = [];

cityNames.forEach(function(city) {
  var roi = cityConfigs[city];
  var cityLon = ee.Number(roi.centroid(100).coordinates().get(0));

  targetYears.forEach(function(year) {
   var landsatCol = ee.ImageCollection("LANDSAT/LC08/C02/T1_L2")
      .filterBounds(roi)
      .filterDate(year + '-01-01', year + '-12-31')
      .filter(ee.Filter.lt('CLOUD_COVER', 50));
    
    var modisTimeCol = ee.ImageCollection("MODIS/061/MOD11A1")
      .filterBounds(roi)
      .filterDate(year + '-01-01', year + '-12-31')
      .select('Day_view_time');
    
    var origStack = ee.Image(assetRoot + city + '_' + year + '_Original_LST');
    var corrStack = ee.Image(assetRoot + city + '_' + year + '_LST_Nadir');

    var matchedImages = landsatCol.map(function(lImage) {
      var date = lImage.date();
      var nadirCandidates = getBandNameCandidates(date, 'LST');
      var origCandidates = getBandNameCandidates(date, 'LST')
        .cat([ee.String('L_').cat(date.format('YYYY_MM_DD')).cat('_LST_Day_1km')]);
      
      var bandNamesNadir = corrStack.bandNames();
      var bandNamesOrig = origStack.bandNames();
      
      var matchedNadir = nadirCandidates.map(function(c) { return ee.Algorithms.If(bandNamesNadir.contains(c), c, null); }).removeAll([null]);
      var matchedOrig = origCandidates.map(function(c) { return ee.Algorithms.If(bandNamesOrig.contains(c), c, null); }).removeAll([null]);
      var hasBoth = matchedNadir.size().gt(0).and(matchedOrig.size().gt(0));
      
      var nadirBand = ee.String(ee.Algorithms.If(hasBoth, matchedNadir.get(0), ''));
      var origBand = ee.String(ee.Algorithms.If(hasBoth, matchedOrig.get(0), ''));
      
      var sceneTimeStr = ee.String(lImage.get('SCENE_CENTER_TIME')); 
      var utcHour = ee.Number.parse(sceneTimeStr.slice(0, 2))
                      .add(ee.Number.parse(sceneTimeStr.slice(3, 5)).divide(60));
      var localSolarTime = utcHour.add(cityLon.divide(15));
      localSolarTime = ee.Number(ee.Algorithms.If(localSolarTime.gte(24), localSolarTime.subtract(24), 
                       ee.Algorithms.If(localSolarTime.lt(0), localSolarTime.add(24), localSolarTime)));

      var dayStart = ee.Date.fromYMD(date.get('year'), date.get('month'), date.get('day'));
      var dayEnd = dayStart.advance(1, 'day');
      var modisDayCol = modisTimeCol.filterDate(dayStart, dayEnd);
      var canComputeModis = hasBoth.and(modisDayCol.size().gt(0));

      var modisTimeDict = ee.Dictionary(ee.Algorithms.If(
        canComputeModis,
        modisDayCol.first().multiply(0.1).reduceRegion({
          reducer: ee.Reducer.mean(),
          geometry: roi,
          scale: 1000,
          maxPixels: 1e8,
          bestEffort: true
        }),
        ee.Dictionary({'Day_view_time': null})
      ));

      var modisLocalTime = modisTimeDict.get('Day_view_time');
      var hasValidModisTime = ee.Number(ee.Algorithms.If(ee.Algorithms.IsEqual(modisLocalTime, null), 0, 1));
      var isValidMatch = canComputeModis.and(hasValidModisTime);

      var timeDiff = ee.Number(ee.Algorithms.If(
        isValidMatch,
        localSolarTime.subtract(ee.Number(modisLocalTime)).abs(),
        999
      ));

      return ee.Image(ee.Algorithms.If(isValidMatch,
        lImage.select(['ST_B10', 'QA_PIXEL'])
              .addBands(origStack.select([origBand], ['Original_LST_K']))
              .addBands(corrStack.select([nadirBand], ['Nadir_LST_K']))
              .set({
                'match': 1,
                'city': city,
                'year': year,
                'city_roi': roi,
                'Landsat_Local_Time': localSolarTime,
                'MODIS_Local_Time': modisLocalTime,
                'Time_Diff': timeDiff
              }),
        lImage.select(['ST_B10', 'QA_PIXEL']).set('match', 0)
      ));
    });
    
    allMatchedImagesList.push(matchedImages.filter(ee.Filter.eq('match', 1)));
  });
});

var globalCol = ee.ImageCollection(ee.FeatureCollection(allMatchedImagesList).flatten());

var top200Col = globalCol.sort('Time_Diff').limit(200);

var maxTimeDiffHours = top200Col.aggregate_max('Time_Diff');
var maxTimeDiffMins = ee.Number(maxTimeDiffHours).multiply(60);

print('200 景影像 Landsat 与 MODIS 最大时间差 (小时):', maxTimeDiffHours);
print('200 景影像 Landsat 与 MODIS 最大时间差 (分钟):', maxTimeDiffMins);
print('200 景影像时间差统计 (小时):', top200Col.aggregate_stats('Time_Diff'));

var top200MaskedImages = top200Col.map(function(img) {
  var roi = ee.Geometry(img.get('city_roi'));
  
  var qa = img.select('QA_PIXEL');
  var cloudMask = qa.bitwiseAnd(1).eq(0).and(qa.bitwiseAnd(1 << 1).eq(0))
                    .and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0))
                    .and(qa.bitwiseAnd(1 << 5).eq(0));
  var l8_30m = img.select('ST_B10').multiply(0.00341802).add(149.0).updateMask(cloudMask).rename('Landsat_LST_K');
  
  var l8 = l8_30m.reduceResolution({reducer: ee.Reducer.mean(), maxPixels: 65535})
                 .reproject({crs: 'EPSG:4326', scale: 1000})
                 .clip(roi);
                 
  var orig = img.select('Original_LST_K').clip(roi);
  var nadir = img.select('Nadir_LST_K').clip(roi);
  
  var tempMask = l8.gt(273.15).and(l8.lt(343.15))
                 .and(orig.gt(273.15)).and(orig.lt(343.15))
                 .and(nadir.gt(273.15)).and(nadir.lt(343.15));
  var diffMask = orig.subtract(l8).abs().lte(20)
                 .and(nadir.subtract(l8).abs().lte(20));
  var finalMask = tempMask.and(diffMask);
  
  return ee.Image([l8, orig, nadir]).updateMask(finalMask)
           .copyProperties(img, ['city', 'year', 'city_roi', 'Time_Diff']);
});

var top200StatsFeatures = top200MaskedImages.map(function(img) {
  var roi = ee.Geometry(img.get('city_roi'));
  var x = img.select('Landsat_LST_K');
  var y_o = img.select('Original_LST_K');
  var y_n = img.select('Nadir_LST_K');
  
  var count = ee.Image.constant(1).updateMask(x.mask()).rename('count');
  var bias_o = y_o.subtract(x).rename('bias_o');
  var bias_n = y_n.subtract(x).rename('bias_n');
  var mse_o = bias_o.pow(2).rename('mse_o');
  var mse_n = bias_n.pow(2).rename('mse_n');
  
  var sumX = x.rename('sumX');
  var sumYo = y_o.rename('sumYo');
  var sumYn = y_n.rename('sumYn');
  var sumX2 = x.pow(2).rename('sumX2');
  var sumYo2 = y_o.pow(2).rename('sumYo2');
  var sumYn2 = y_n.pow(2).rename('sumYn2');
  var sumXYo = x.multiply(y_o).rename('sumXYo');
  var sumXYn = x.multiply(y_n).rename('sumXYn');

  var statImage = ee.Image([count, bias_o, bias_n, mse_o, mse_n, sumX, sumYo, sumYn, sumX2, sumYo2, sumYn2, sumXYo, sumXYn]);
  
  var imageStats = statImage.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: roi, 
    scale: 1000,
    maxPixels: 1e9,
    tileScale: 4
  });
  
  return ee.Feature(null, imageStats);
});

var globalStats = top200StatsFeatures.reduceColumns({
  reducer: ee.Reducer.sum().repeat(13),
  selectors: ['count', 'bias_o', 'bias_n', 'mse_o', 'mse_n', 'sumX', 'sumYo', 'sumYn', 'sumX2', 'sumYo2', 'sumYn2', 'sumXYo', 'sumXYn']
});

var calculateFinalMetrics = function(stats) {
  var sums = ee.List(stats.get('sum'));
  var N = ee.Number(sums.get(0));
  
  var mseOrig = ee.Number(sums.get(3)).divide(N);
  var rmseOrig = mseOrig.sqrt();
  var mseNadir = ee.Number(sums.get(4)).divide(N);
  var rmseNadir = mseNadir.sqrt();
  
  var biasOrig = ee.Number(sums.get(1)).divide(N);
  var biasNadir = ee.Number(sums.get(2)).divide(N);
  
  var computeR2_EE = function(sumX, sumY, sumX2, sumY2, sumXY, n) {
    var num = ee.Number(n).multiply(sumXY).subtract(ee.Number(sumX).multiply(sumY));
    var denom1 = ee.Number(n).multiply(sumX2).subtract(ee.Number(sumX).multiply(sumX));
    var denom2 = ee.Number(n).multiply(sumY2).subtract(ee.Number(sumY).multiply(sumY));
    var denominator = denom1.multiply(denom2);
    return ee.Algorithms.If(denominator.lte(0), 0, num.pow(2).divide(denominator));
  };

  var r2Orig = computeR2_EE(sums.get(5), sums.get(6), sums.get(8), sums.get(9), sums.get(11), N);
  var r2Nadir = computeR2_EE(sums.get(5), sums.get(7), sums.get(8), sums.get(10), sums.get(12), N);
  
  return ee.Dictionary({
    '0_有效像元总对数 (N)': N,
    '1_Original_RMSE (未校正)': rmseOrig,
    '2_Original_R²': r2Orig,
    '3_Original_Bias': biasOrig,
    '4_Nadir_RMSE (天顶校正)': rmseNadir,
    '5_Nadir_R²': r2Nadir,
    '6_Nadir_Bias': biasNadir
  });
};

print('全球 24 城市 200 景影像最终验证统计指标 (1km):', calculateFinalMetrics(globalStats));

var exportSamples = top200MaskedImages.map(function(img) {
  return img.sample({
    region: ee.Geometry(img.get('city_roi')),  
    scale: 1000, 
    numPixels: 150,
    seed: 42, 
    geometries: false        
  }).map(function(feat) {
    return feat.set({
      'City': img.get('city'),
      'Year': img.get('year'),
      'Time_Diff_Hours': img.get('Time_Diff')
    });
  });
}).flatten();

var finalExportCol = exportSamples.select(['City', 'Year', 'Time_Diff_Hours', 'Landsat_LST_K', 'Original_LST_K', 'Nadir_LST_K']);

Export.table.toDrive({
  collection: finalExportCol,
  description: 'Export_LST_Pixels_For_Python',
  folder: 'GEE_LST_Export',
  fileNamePrefix: 'LST_Sampled_Pixels_200Images',
  fileFormat: 'CSV'
});