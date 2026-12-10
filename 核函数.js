// ==========================================================
// 所需要的城市数据来源于U-Surf: A global 1km spatially continuous urban surface property dataset for kilometer-scale urban-resolving Earth system modeling文章https://doi.org/10.5194/essd-2024-416
// ==========================================================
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

var startYear = 2020;
var endYear = 2024;
var assetRoot = "your_project_id";

Object.keys(cityConfigs).forEach(function(cityName) {
  var roi = cityConfigs[cityName];

  var hw_img = ee.Image(assetRoot + "global_CANYON_HWR").select('b1').clip(roi).rename('hw');
  var lp_img = ee.Image(assetRoot + "global_WTLUNIT_ROOF").select('b1').clip(roi).clamp(0, 0.99).rename('lp');

  var mod11 = ee.ImageCollection("MODIS/061/MOD11A1").filterBounds(roi);
  var modAngles = ee.ImageCollection("MODIS/061/MOD09GA")
    .filterBounds(roi)
    .select(['SolarZenith', 'SensorZenith', 'SolarAzimuth', 'SensorAzimuth']);

  var filterQuality = function(image) {
    var lst = image.select('LST_Day_1km');
    var qc = image.select('QC_Day');
    var qaMask = qc.bitwiseAnd(3).lte(1); 
    var validMask = qaMask.and(lst.mask());
    var stats = validMask.rename('valid_mask').reduceRegion({
      reducer: ee.Reducer.mean(), 
      geometry: roi, 
      scale: 1000, 
      bestEffort: true, 
      maxPixels: 1e9
    });
    var validFraction = ee.Number(stats.get('valid_mask'));
    validFraction = ee.Algorithms.If(validFraction, validFraction, 0);
    return image.updateMask(validMask).set('valid_fraction', validFraction);
  };

  var processedLST = mod11
    .filterDate(startYear + '-01-01', (endYear + 1) + '-01-01')
    .map(filterQuality)
    .filter(ee.Filter.gt('valid_fraction', 0.05));

  var filter = ee.Filter.equals({leftField: 'system:time_start', rightField: 'system:time_start'});
  var join = ee.Join.saveBest({matchKey: 'angle_data', measureKey: 'time_diff'});
  var joinedCol = ee.ImageCollection(join.apply(processedLST, modAngles, filter));

  var calculateKernels = function(image) {
    var angles = ee.Image(image.get('angle_data'));
    var theta_s = angles.select('SolarZenith').multiply(0.01).multiply(Math.PI/180);
    var theta_v = angles.select('SensorZenith').multiply(0.01).multiply(Math.PI/180);
    var phi_s = angles.select('SolarAzimuth').multiply(0.01).multiply(Math.PI/180);
    var phi_v = angles.select('SensorAzimuth').multiply(0.01).multiply(Math.PI/180);
    
    var phi = phi_s.subtract(phi_v).abs();
    phi = phi.where(phi.gt(Math.PI), ee.Image(Math.PI).multiply(2).subtract(phi));
    
    var cos_phi = phi.cos();

    var hw = hw_img;
    var lp = lp_img;
    
    var lp_term = ee.Image(1).subtract(lp.sqrt()).multiply(lp.sqrt());
    var term_common = hw.multiply(4.0 / Math.PI).multiply(lp_term);
    var Fv = term_common.multiply(theta_v.tan());
    
    var tan_s = theta_s.tan();
    var tan_v = theta_v.tan();
    
    var dist_sq = tan_s.pow(2).add(tan_v.pow(2)).subtract(tan_s.multiply(tan_v).multiply(2).multiply(cos_phi));
    var dist_term = dist_sq.max(0).sqrt(); 
    var denom = tan_s.add(tan_v).add(0.0001); 
    var bracket_term = ee.Image(1).subtract(dist_term.divide(denom));
    
    var O = term_common.divide(2).multiply(tan_s).multiply(bracket_term).multiply(cos_phi.add(1));
    
    var kshw = O.multiply(-1).rename('kshw');
    var kiso = Fv.rename('kiso');
    var kori_term = ee.Image(Math.PI).subtract(phi).multiply(cos_phi).add(phi.sin());
    var kori = Fv.multiply(0.25).multiply(kori_term).rename('kori');

    var dateString = image.date().format('yyyy_MM_dd');
    return image.addBands([kshw, kori, kiso])
                .select(['kshw', 'kori', 'kiso']) 
                .set('system:index', dateString);
  };

  var finalCol = joinedCol.map(calculateKernels);

  for (var y = startYear; y <= endYear; y++) {
    var yearlyCol = finalCol.filter(ee.Filter.calendarRange(y, y, 'year'));
    
    var dailyStack = ee.Image(ee.Algorithms.If(
      yearlyCol.size().gt(0),
      yearlyCol.toBands(),
      ee.Image.constant(0).rename('no_data')
    ));
    
    var oldBands = dailyStack.bandNames();
    var newBands = oldBands.map(function(name) {
      return ee.String('d_').cat(name);
    });
    dailyStack = dailyStack.rename(newBands);
    
    var assetName = cityName + '_' + y + '_threeK';
    var fullAssetId = assetRoot + assetName; 
    
    Export.image.toAsset({
      image: dailyStack,
      description: 'Export_' + assetName,
      assetId: fullAssetId, 
      region: roi.bounds(), 
      scale: 1000, 
      crs: 'EPSG:4326', 
      maxPixels: 1e9,
      pyramidingPolicy: {'.default': 'mean'}
    });
  }
  
  Map.addLayer(roi, {color: 'red', opacity: 0.3}, cityName + ' Boundary');
});

print('请在 Tasks 面板中启动任务。');