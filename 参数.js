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

var assetRoot = "your_project_id"; 
var startYear = 2020;
var endYear = 2024;
var kernelPrefix = 'd_'; 

var modAngles = ee.ImageCollection("MODIS/061/MOD09GA").select(['SolarZenith']); 
var era5 = ee.ImageCollection("ECMWF/ERA5_LAND/HOURLY").select('temperature_2m'); 

Object.keys(cityConfigs).forEach(function(cityName) {
  var roi = cityConfigs[cityName];

  var hw_img = ee.Image(assetRoot + "global_CANYON_HWR").select('b1').clip(roi).unmask(0).rename('hw');
  var urbanMask = hw_img.gt(0.01); 

  for (var year = startYear; year <= endYear; year++) {
    var startDate = ee.Date.fromYMD(year, 1, 1);
    var endDate = ee.Date.fromYMD(year, 12, 31).advance(1, 'day');
    var isLeap = ee.Algorithms.If(ee.Number(year).mod(4).eq(0).and(ee.Number(year).mod(100).neq(0)).or(ee.Number(year).mod(400).eq(0)), 366, 365);
    var N = ee.Number(isLeap);
    
    var equinoxMap = ee.Dictionary({
      '2020': '2020-03-20', '2021': '2021-03-20', '2022': '2022-03-20', '2023': '2023-03-21', '2024': '2024-03-20'
    });
    var vernalEquinoxDate = ee.Date(equinoxMap.get(ee.String(ee.Number(year).toInt())));

    var dayList = ee.List.sequence(0, N.subtract(1));
    var dailyTairCol = ee.ImageCollection(dayList.map(function(d) {
      var start = startDate.advance(d, 'day');
      var end = start.advance(1, 'day');
      var dailyMean = era5.filterDate(start, end).mean().rename('Tair');
      
      var d_raw = start.difference(vernalEquinoxDate, 'day');
      var d_relative = ee.Algorithms.If(d_raw.lt(0), d_raw.add(N), d_raw);
      var omega = ee.Number(d_relative).divide(N).multiply(2 * Math.PI);
      
      var x0 = ee.Image.constant(1).toFloat().rename('x0');
      var x1 = ee.Image.constant(omega.sin()).toFloat().rename('x1');
      var x2 = ee.Image.constant(omega.cos()).toFloat().rename('x2');
      
      return ee.Image.cat([x0, x1, x2, dailyMean]).set('system:time_start', start.millis());
    }));

    var tairFit = dailyTairCol.reduce(ee.Reducer.linearRegression({numX: 3, numY: 1}))
                              .select('coefficients').arrayProject([0]).arrayFlatten([['c0_air', 'c1_air', 'c2_air']]);
    
    var c0_air = tairFit.select('c0_air').unmask(0); 
    var c1_air = tairFit.select('c1_air').unmask(0); 
    var c2_air = tairFit.select('c2_air').unmask(0); 

    var ndviAsset = ee.Image(assetRoot + cityName + '_' + year + '_NDVI'); 
    var ndviMax = ndviAsset.select('NDVI_max').toFloat();
    var ndviMin = ndviAsset.select('NDVI_min').toFloat();
    var validNdviBands = ndviAsset.bandNames().filter(ee.Filter.stringContains('item', 'NDVI_20')); 
    var ndviCol = ee.ImageCollection(validNdviBands.map(function(bName) {
      var dateStr = ee.String(bName).replace('NDVI_', '').replace('_', '-', 'g'); 
      return ndviAsset.select([bName]).rename('NDVI').set('system:time_start', ee.Date(dateStr).millis());
    }));

    var kernelImg = ee.Image(assetRoot + cityName + '_' + year + '_threeK');
    var kernelBands = kernelImg.bandNames();
    var lstImg = ee.Image(assetRoot + cityName + '_' + year + '_Original_LST');
    var lstCol = ee.ImageCollection(lstImg.bandNames().map(function(bName){
        var dateStr = ee.String(bName).slice(2, 12).replace('_', '-', 'g');
        return lstImg.select([bName]).rename('LST_Day_1km').set('system:time_start', ee.Date(dateStr).millis());
    }));

    var joinedCol = ee.ImageCollection(ee.Join.saveBest({matchKey: 'angle_data', measureKey: 'time_diff'})
                    .apply(lstCol, modAngles.filterDate(startDate, endDate).filterBounds(roi), 
                           ee.Filter.equals({leftField: 'system:time_start', rightField: 'system:time_start'})));

    var atcCol = joinedCol.map(function(image) {
      var d_raw = image.date().difference(vernalEquinoxDate, 'day');
      var d_relative = ee.Algorithms.If(d_raw.lt(0), d_raw.add(N), d_raw);
      var omega_t = ee.Number(d_relative).divide(N).multiply(2 * Math.PI);
      
      var X0 = ee.Image.constant(1).toFloat().rename('X0');
      var X1 = ee.Image.constant(omega_t.sin()).toFloat().rename('X1');
      var X2 = ee.Image.constant(omega_t.cos()).toFloat().rename('X2');
      var lst = image.select('LST_Day_1km').rename('LST');
      
      return ee.Image.cat([X0, X1, X2, lst]).toFloat().updateMask(lst.mask()).updateMask(urbanMask);
    });

    var atcFit = atcCol.reduce(ee.Reducer.linearRegression({numX: 3, numY: 1}))
                       .select('coefficients').arrayProject([0]).arrayFlatten([['T0', 'c1', 'c2']]);
    
    var T0 = atcFit.select('T0');
    var c1 = atcFit.select('c1');
    var c2 = atcFit.select('c2');

    var residualCol = joinedCol.map(function(image) {
      var d_raw = image.date().difference(vernalEquinoxDate, 'day');
      var d_relative = ee.Algorithms.If(d_raw.lt(0), d_raw.add(N), d_raw);
      var omega_t = ee.Number(d_relative).divide(N).multiply(2 * Math.PI);
      var lst = image.select('LST_Day_1km');
      
      var X1_img = ee.Image.constant(omega_t.sin()).toFloat();
      var X2_img = ee.Image.constant(omega_t.cos()).toFloat();
      
      var lst_atc = T0.add(c1.multiply(X1_img)).add(c2.multiply(X2_img));
      var lst_res = lst.subtract(lst_atc).rename('LST_res');

      var dailyTairImg = dailyTairCol.filterDate(image.date(), image.date().advance(1, 'day')).first();
      var dailyTair = ee.Image(ee.Algorithms.If(dailyTairImg, dailyTairImg.select('Tair'), era5.filterDate(image.date(), image.date().advance(1, 'day')).mean())).unmask(0);
      var tairModeled = c0_air.add(c1_air.multiply(X1_img)).add(c2_air.multiply(X2_img));
      var deltaTair = dailyTair.subtract(tairModeled);
      
      var currentNdviCol = ndviCol.filterDate(image.date().advance(-20, 'day'), image.date().advance(20, 'day'));
      var currentNdvi = ee.Image(ee.Algorithms.If(currentNdviCol.size().gt(0), currentNdviCol.median(), ndviMax.add(ndviMin).divide(2)));
      var ndviDiff = ndviMax.subtract(ndviMin).max(0.001);
      var ndviTerm = deltaTair.multiply(ndviDiff).divide(currentNdvi.subtract(ndviMin).add(1));
      var X3 = ndviTerm.unmask(0).toFloat().rename('X3'); 

      var dateStr = image.date().format('yyyy_MM_dd');
      var getKernel = function(suffix) {
        var bName = ee.String(kernelPrefix).cat(dateStr).cat(suffix);
        return ee.Image(ee.Algorithms.If(kernelBands.contains(bName), kernelImg.select([bName]), ee.Image.constant(0).toFloat().updateMask(0)));
      };
      var kshw = getKernel('_kshw');
      var kori = getKernel('_kori');
      var kiso = getKernel('_kiso');

      var angles = ee.Image(image.get('angle_data'));
      var theta_s = angles.select('SolarZenith').multiply(0.01).multiply(Math.PI/180); 

      var X4 = theta_s.cos().multiply(kiso).toFloat().rename('X4');  
      var X5 = theta_s.multiply(2).sin().multiply(kori).toFloat().rename('X5'); 
      var X6 = theta_s.cos().multiply(kshw).toFloat().rename('X6');          

      return ee.Image.cat([X3, X4, X5, X6, lst_res])
                     .toFloat().updateMask(lst.mask()).updateMask(urbanMask); 
    });

    var residualFit = residualCol.reduce(ee.Reducer.linearRegression({numX: 4, numY: 1}))
                                 .select('coefficients').arrayProject([0]).arrayFlatten([
                                   ['lambda', 'a_sw_ig', 'a_w', 'a_sg_ig']
                                 ]);

    var finalParameters = ee.Image.cat([
      T0, c1, c2, 
      residualFit.select('lambda'), 
      residualFit.select('a_sw_ig'), 
      residualFit.select('a_w'), 
      residualFit.select('a_sg_ig'),
      c0_air, c1_air, c2_air 
    ]).clip(roi).toFloat().rename([
      'T0', 'c1', 'c2', 'lambda', 'a_sw_ig', 'a_w', 'a_sg_ig', 'c0_air', 'c1_air', 'c2_air'
    ]);

    var exportId = cityName + '_' + year + '_GUTA_10P';
    Export.image.toAsset({
      image: finalParameters,
      description: 'Export_' + exportId,
      assetId: assetRoot + exportId,
      region: roi.bounds(),
      scale: 1000,
      crs: 'EPSG:4326',
      maxPixels: 1e13
    });
  }
});