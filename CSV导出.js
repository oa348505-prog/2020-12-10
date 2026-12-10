// ============================================================================
// GEE: 24 cities, 2020-2024, one raw-feature CSV per city and year
//
// Important:
//   1) No min-max scaling, z-score scaling, centering, or other normalization.
//   2) MOD09GA angles are multiplied by 0.01 only to restore degrees.
//   3) ERA5-Land hourly solar radiation (surface_solar_radiation_downwards_hourly)is divided by 3600 to restore W/m2.
//   4) SVF = 1 / sqrt((2 * hw)^2 + 1)
//   5) lst_diff_target and suhi_target are negated (* -1) before export.
//   6) Only dates shared by every required daily asset are exported.
//   7) dropNulls=true means every exported row has all selected pixel fields.
//   8) The script creates 24 x 5 = 120 export tasks. Each task must be run
//      separately from the Tasks tab.
// ============================================================================

var ASSET_ROOT = 'your_project_id';
var DRIVE_FOLDER = 'GEE_RAW_BY_CITY_YEAR';
var EXPORT_PREFIX = 'all_raw_features';
var SCALE = 1000;
var CRS = 'EPSG:4326';
var YEARS = [2020, 2021, 2022, 2023, 2024];

var EXCLUDED_2022_DATES = ee.List([
  '2022_10_11', '2022_10_12', '2022_10_13', '2022_10_14',
  '2022_10_15', '2022_10_16', '2022_10_17', '2022_10_18',
  '2022_10_19', '2022_10_20', '2022_10_21', '2022_10_22'
]);

var cityConfigs = {
  'Shanghai': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filterBounds(ee.Geometry.Point([121.4737, 31.2304]))
    .filter(ee.Filter.eq('ADM0_NAME', 'China')).first().geometry(),
  'Tokyo': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filterBounds(ee.Geometry.Point([139.767, 35.681]))
    .filter(ee.Filter.eq('ADM0_NAME', 'Japan')).first().geometry()
    .intersection(ee.Geometry.Rectangle([138.8, 35.4, 140.0, 36.0])),
  'London': ee.Geometry.Polygon([[[-0.11, 51.66], [-0.24, 51.66],
    [-0.35, 51.60], [-0.48, 51.56], [-0.51, 51.46], [-0.42, 51.35],
    [-0.30, 51.30], [-0.15, 51.28], [0.05, 51.28], [0.15, 51.34],
    [0.33, 51.48], [0.28, 51.58], [0.18, 51.66], [0.03, 51.69]]],
    null, false),
  'Lima': ee.FeatureCollection('FAO/GAUL/2015/level2').filter(ee.Filter.and(
    ee.Filter.eq('ADM0_NAME', 'Peru'), ee.Filter.eq('ADM1_NAME', 'Lima'),
    ee.Filter.eq('ADM2_NAME', 'Lima'))).geometry(),
  'Beijing': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filterBounds(ee.Geometry.Point([116.4074, 39.9042]))
    .filter(ee.Filter.eq('ADM0_NAME', 'China')).first().geometry(),
  'SaoPaulo': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filter(ee.Filter.and(ee.Filter.eq('ADM1_NAME', 'Sao Paulo'),
      ee.Filter.eq('ADM2_NAME', 'Sao Paulo'))).geometry(),
  'SaintPetersburg': ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM1')
    .filter(ee.Filter.eq('shapeGroup', 'RUS'))
    .filterBounds(ee.Geometry.Point([30.3158, 59.9343])).first().geometry(),
  'Melbourne': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filterBounds(ee.Geometry.Point([144.9631, -37.8136]))
    .filter(ee.Filter.eq('ADM0_NAME', 'Australia')).first().geometry(),
  'MexicoCity': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filter(ee.Filter.eq('ADM0_NAME', 'Mexico')).filter(ee.Filter.or(
      ee.Filter.eq('ADM1_NAME', 'Distrito Federal'),
      ee.Filter.eq('ADM1_NAME', 'Ciudad de Mexico'))).geometry(),
  'Toronto': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filterBounds(ee.Geometry.Point([-79.3871, 43.6426]))
    .filter(ee.Filter.eq('ADM0_NAME', 'Canada')).first().geometry(),
  'Stockholm': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Sweden'),
      ee.Filter.stringContains('ADM2_NAME', 'Stockholm'))).geometry(),
  'Paris': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'France'),
      ee.Filter.eq('ADM2_NAME', 'Paris'))).geometry(),
  'BuenosAires': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filter(ee.Filter.eq('ADM0_NAME', 'Argentina'))
    .filterBounds(ee.Geometry.Point([-58.44, -34.61]))
    .map(function(f) { return f.set('area', f.geometry().area()); })
    .sort('area').first().geometry(),
  'CapeTown': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filterBounds(ee.Geometry.Point([18.4241, -33.9249]))
    .filter(ee.Filter.eq('ADM0_NAME', 'South Africa')).first().geometry(),
  'Cairo': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filterBounds(ee.Geometry.Point([31.2357, 30.0444]))
    .filter(ee.Filter.eq('ADM0_NAME', 'Egypt')).first().geometry(),
  'Singapore': ee.FeatureCollection('FAO/GAUL/2015/level0')
    .filter(ee.Filter.eq('ADM0_NAME', 'Singapore')).geometry(),
  'NewDelhi': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'India'),
      ee.Filter.eq('ADM1_NAME', 'Delhi'))).geometry(),
  'LosAngeles': ee.FeatureCollection('TIGER/2018/Counties')
    .filter(ee.Filter.and(ee.Filter.eq('STATEFP', '06'),
      ee.Filter.eq('NAME', 'Los Angeles'))).geometry(),
  'Johannesburg': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filter(ee.Filter.eq('ADM0_NAME', 'South Africa'))
    .filter(ee.Filter.eq('ADM1_NAME', 'Gauteng'))
    .filter(ee.Filter.stringContains('ADM2_NAME', 'Johannesburg')).geometry(),
  'NewYork': ee.FeatureCollection('TIGER/2018/Counties')
    .filter(ee.Filter.eq('STATEFP', '36')).filter(ee.Filter.inList(
      'NAME', ['New York', 'Kings', 'Queens', 'Bronx', 'Richmond'])).geometry(),
  'Darwin': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filterBounds(ee.Geometry.Point([130.8456, -12.4634]))
    .filter(ee.Filter.eq('ADM0_NAME', 'Australia')).first().geometry(),
  'Dubai': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'United Arab Emirates'),
      ee.Filter.eq('ADM1_NAME', 'Dubai'))).geometry(),
  'Athens': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Greece'),
      ee.Filter.eq('ADM1_NAME', 'Attiki'))).geometry(),
  'Jakarta': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filterBounds(ee.Geometry.Point([106.827, -6.175]))
    .filter(ee.Filter.eq('ADM0_NAME', 'Indonesia')).first().geometry()
    .intersection(ee.Geometry.Rectangle([106.60, -6.40, 107.00, -6.00]))
};

var lczImage = ee.ImageCollection('RUB/RUBCLIM/LCZ/global_lcz_map/latest')
  .mosaic().select('LCZ');

function datesFromBandNames(bandNames) {
  return ee.List(bandNames).map(function(name) {
    var matches = ee.String(name).match('20[0-9]{2}_[0-9]{2}_[0-9]{2}');
    return ee.String(ee.List(matches).cat(ee.List([''])).get(0));
  }).removeAll(['']).distinct().sort();
}

function commonDates(images) {
  var result = datesFromBandNames(ee.Image(images[0]).bandNames());
  for (var i = 1; i < images.length; i++) {
    var otherDates = datesFromBandNames(ee.Image(images[i]).bandNames());
    result = result.filter(ee.Filter.inList('item', otherDates));
  }
  return result.sort();
}

function bandForDate(image, dateToken, outputName) {
  image = ee.Image(image);
  var hits = image.bandNames().filter(
    ee.Filter.stringContains('item', ee.String(dateToken))
  );
  return image.select([ee.String(hits.get(0))]).rename(outputName);
}

function seasonForDate(date, isNorthernHemisphere) {
  var month = ee.Date(date).get('month');
  var north = month.eq(12).or(month.lte(2)).multiply(4)
    .add(month.gte(3).and(month.lte(5)).multiply(1))
    .add(month.gte(6).and(month.lte(8)).multiply(2))
    .add(month.gte(9).and(month.lte(11)).multiply(3));
  var south = month.eq(12).or(month.lte(2)).multiply(2)
    .add(month.gte(3).and(month.lte(5)).multiply(3))
    .add(month.gte(6).and(month.lte(8)).multiply(4))
    .add(month.gte(9).and(month.lte(11)).multiply(1));
  return ee.Number(ee.Algorithms.If(isNorthernHemisphere, north, south));
}

function staticBandsForCity(roi) {
  var projection = {crs: CRS, scale: SCALE};
  var lonLat = ee.Image.pixelLonLat();
  var hw = ee.Image(ASSET_ROOT + 'global_CANYON_HWR').select('b1')
    .reproject(projection).rename('hw_raw');
  var lp = ee.Image(ASSET_ROOT + 'global_WTLUNIT_ROOF').select('b1')
    .reproject(projection).rename('lp_raw');
  var height = ee.Image(ASSET_ROOT + 'global_HT_ROOF').select('b1')
    .reproject(projection).rename('height_raw');
  var urban = ee.Image(ASSET_ROOT + 'global_PCT_URBAN').select('b1')
    .reproject(projection).rename('urban_raw');
  var svf = ee.Image.constant(1)
    .divide(hw.multiply(2).pow(2).add(1).sqrt())
    .rename('svf_raw');

  return ee.Image.cat([
    lonLat.select('longitude').rename('lon_raw'),
    lonLat.select('latitude').rename('lat_raw'),
    hw, lp, height, urban, svf,
    lczImage.reproject(projection).rename('lcz')
  ]).clip(roi);
}

function modisAngleBands(roi, date) {
  var dummy = ee.Image.constant([0, 0, 0, 0])
    .rename(['SolarZenith', 'SensorZenith', 'SolarAzimuth', 'SensorAzimuth'])
    .updateMask(ee.Image.constant(0));
  var modis = ee.ImageCollection('MODIS/061/MOD09GA')
    .filterBounds(roi)
    .filterDate(date, ee.Date(date).advance(1, 'day'))
    .select(['SolarZenith', 'SensorZenith', 'SolarAzimuth', 'SensorAzimuth'])
    .merge(ee.ImageCollection([dummy]))
    .mean()
    .multiply(0.01); // scale factor -> degrees; not normalization

  var vza = modis.select('SensorZenith');
  var vaa = modis.select('SensorAzimuth').rename('vaa_raw');
  var saa = modis.select('SolarAzimuth').rename('saa_raw');
  var raaDifference = vaa.subtract(saa).abs();
  var raa = raaDifference.where(
    raaDifference.gt(180), ee.Image.constant(360).subtract(raaDifference)
  ).rename('raa_raw');
  var signedVza = vza.where(vaa.lt(0), vza.multiply(-1))
    .rename('vza_signed_raw');

  return ee.Image.cat([
    modis.select('SolarZenith').rename('sza_raw'),
    signedVza, saa, vaa, raa
  ]);
}

function era5Bands(cityLongitude, date) {
  var dummy = ee.Image.constant([0, 0, 0])
    .rename(['u_component_of_wind_10m', 'v_component_of_wind_10m',
      'surface_solar_radiation_downwards_hourly'])
    .updateMask(ee.Image.constant(0));

  var utcHour = ee.Number(10.5).subtract(ee.Number(cityLongitude).divide(15))
    .round();
  var targetUtcDate = ee.Date(date).advance(utcHour, 'hour');
  var era5 = ee.ImageCollection('ECMWF/ERA5_LAND/HOURLY')
    .filterDate(targetUtcDate, targetUtcDate.advance(1, 'hour'))
    .select(['u_component_of_wind_10m', 'v_component_of_wind_10m',
      'surface_solar_radiation_downwards_hourly'])
    .merge(ee.ImageCollection([dummy]))
    .mean();

  var u = era5.select('u_component_of_wind_10m');
  var v = era5.select('v_component_of_wind_10m');
  var wind = u.pow(2).add(v.pow(2)).sqrt().rename('wind_speed_raw');
  var solarRadiation = era5.select('surface_solar_radiation_downwards_hourly')
    .divide(3600).rename('sr_raw'); // hourly J/m2 -> W/m2
  return ee.Image.cat([wind, solarRadiation]);
}

var outputColumns = [
  'city', 'year', 'season', 'date',
  'lon_raw', 'lat_raw',
  'hw_raw', 'lp_raw', 'height_raw', 'urban_raw', 'svf_raw', 'lcz',
  'ndvi_raw',
  'sza_raw', 'vza_signed_raw', 'saa_raw', 'vaa_raw', 'raa_raw',
  'wind_speed_raw', 'sr_raw',
  'lst_diff_target', 'lst_original', 'lst_nadir',
  'suhi_target', 'suhii_original', 'suhii_nadir', 'suhii_uniform'
];

Object.keys(cityConfigs).forEach(function(cityName) {
  var roi = cityConfigs[cityName];
  var cityLongitude = roi.centroid(10).coordinates().getNumber(0);
  var isNorthernHemisphere = roi.centroid(10).coordinates().getNumber(1).gte(0);
  var staticBands = staticBandsForCity(roi);

  YEARS.forEach(function(year) {
    var lstDifference = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_LST_different');
    var ndvi = ee.Image(ASSET_ROOT + cityName + '_' + year + '_NDVI');
    var suhiDifference = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_SUHI_different');
    var lstNadir = ee.Image(ASSET_ROOT + cityName + '_' + year + '_LST_Nadir');
    var lstOriginal = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_Original_LST');
    var suhiiNadir = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_Nadir_SUHI');
    var suhiiOriginal = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_Original_SUHI');
    var suhiiUniform = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_SUHI_SIM_UNIFORM');

    var requiredDailyImages = [
      lstDifference, ndvi, suhiDifference, lstNadir, lstOriginal,
      suhiiNadir, suhiiOriginal, suhiiUniform
    ];
    var dateTokens = commonDates(requiredDailyImages);
    if (year === 2022) {
      dateTokens = dateTokens.removeAll(EXCLUDED_2022_DATES);
    }

    var cityYearRows = ee.FeatureCollection(dateTokens.map(function(dateToken) {
      dateToken = ee.String(dateToken);
      var date = ee.Date(dateToken.replace('_', '-', 'g'));
      var season = seasonForDate(date, isNorthernHemisphere);

      var ndviDay = bandForDate(ndvi, dateToken, 'ndvi_raw');
      var lstDifferenceDay = bandForDate(
        lstDifference, dateToken, 'lst_diff_target').multiply(-1);
      var lstOriginalDay = bandForDate(
        lstOriginal, dateToken, 'lst_original');
      var lstNadirDay = bandForDate(lstNadir, dateToken, 'lst_nadir');
      var suhiDifferenceDay = bandForDate(
        suhiDifference, dateToken, 'suhi_target').multiply(-1);

      var tripleSuhii = bandForDate(
        suhiiOriginal, dateToken, 'suhii_original')
        .addBands(bandForDate(suhiiNadir, dateToken, 'suhii_nadir'))
        .addBands(bandForDate(suhiiUniform, dateToken, 'suhii_uniform'));
      var commonValid = tripleSuhii.mask().reduce(ee.Reducer.min())
        .rename('common_valid');
      tripleSuhii = tripleSuhii.updateMask(commonValid);

      var dailyImage = staticBands
        .addBands(ndviDay)
        .addBands(modisAngleBands(roi, date))
        .addBands(era5Bands(cityLongitude, date))
        .addBands([lstDifferenceDay, lstOriginalDay, lstNadirDay])
        .addBands(suhiDifferenceDay)
        .addBands(tripleSuhii);

      var rowMetadata = ee.Dictionary()
        .set('city', cityName)
        .set('year', year)
        .set('season', season)
        .set('date', dateToken);

      return dailyImage.sample({
        region: roi,
        scale: SCALE,
        projection: CRS,
        geometries: false,
        dropNulls: true,
        tileScale: 16
      }).map(function(feature) {
        return ee.Feature(feature).set(rowMetadata);
      });
    })).flatten();

    var exportName = cityName + '_' + year + '_' + EXPORT_PREFIX;
    Export.table.toDrive({
      collection: cityYearRows,
      description: exportName,
      folder: DRIVE_FOLDER,
      fileNamePrefix: exportName,
      fileFormat: 'CSV',
      selectors: outputColumns
    });

    print('Created export task: ' + exportName);
  });
});

var taskCount = Object.keys(cityConfigs).length * YEARS.length;
print('Created ' + taskCount + ' city-year CSV export tasks.');
print('Drive folder: ' + DRIVE_FOLDER);
print('No normalization is applied. Output columns:', outputColumns);
print('Run the required city-year tasks from the Tasks tab.');
// ============================================================================
// GEE: Specified City-Year Tasks Only (11 tasks matching Drive files)
//这部分是发现前边代码以下城市导出出现问题，因此对以下城市重新导出
// Target Tasks:
//   - Jakarta:   2024
//   - Melbourne: 2020, 2021, 2022, 2023, 2024
//   - Paris:     2020, 2021, 2022, 2023, 2024
// ============================================================================

var ASSET_ROOT = 'your_project_id';
var DRIVE_FOLDER = 'GEE_RAW_BY_CITY_YEAR';
var EXPORT_PREFIX = 'all_raw_features';
var SCALE = 1000;
var CRS = 'EPSG:4326';

var EXCLUDED_2022_DATES = ee.List([
  '2022_10_11', '2022_10_12', '2022_10_13', '2022_10_14',
  '2022_10_15', '2022_10_16', '2022_10_17', '2022_10_18',
  '2022_10_19', '2022_10_20', '2022_10_21', '2022_10_22'
]);

var cityConfigs = {
  'Jakarta': ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filterBounds(ee.Geometry.Point([106.827, -6.175]))
    .filter(ee.Filter.eq('ADM0_NAME', 'Indonesia')).first().geometry()
    .intersection(ee.Geometry.Rectangle([106.60, -6.40, 107.00, -6.00])),
  'Melbourne': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filterBounds(ee.Geometry.Point([144.9631, -37.8136]))
    .filter(ee.Filter.eq('ADM0_NAME', 'Australia')).first().geometry(),
  'Paris': ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'France'),
      ee.Filter.eq('ADM2_NAME', 'Paris'))).geometry()
};

var targetTasks = [
  {city: 'Jakarta',   years: [2024]},
  {city: 'Melbourne', years: [2020, 2021, 2022, 2023, 2024]},
  {city: 'Paris',     years: [2020, 2021, 2022, 2023, 2024]}
];

var lczImage = ee.ImageCollection('RUB/RUBCLIM/LCZ/global_lcz_map/latest')
  .mosaic().select('LCZ');

function datesFromBandNames(bandNames) {
  return ee.List(bandNames).map(function(name) {
    var matches = ee.String(name).match('20[0-9]{2}_[0-9]{2}_[0-9]{2}');
    return ee.String(ee.List(matches).cat(ee.List([''])).get(0));
  }).removeAll(['']).distinct().sort();
}

function commonDates(images) {
  var result = datesFromBandNames(ee.Image(images[0]).bandNames());
  for (var i = 1; i < images.length; i++) {
    var otherDates = datesFromBandNames(ee.Image(images[i]).bandNames());
    result = result.filter(ee.Filter.inList('item', otherDates));
  }
  return result.sort();
}

function bandForDate(image, dateToken, outputName) {
  image = ee.Image(image);
  var hits = image.bandNames().filter(
    ee.Filter.stringContains('item', ee.String(dateToken))
  );
  return image.select([ee.String(hits.get(0))]).rename(outputName);
}

function bandForDateZeroFill(image, dateToken, outputName) {
  image = ee.Image(image);
  var hits = image.bandNames().filter(
    ee.Filter.stringContains('item', ee.String(dateToken))
  );
  var selected = ee.Image(ee.Algorithms.If(
    hits.size().gt(0),
    image.select([ee.String(hits.get(0))]).rename(outputName).unmask(0),
    ee.Image.constant(0).toDouble().rename(outputName)
  ));
  return selected;
}

function seasonForDate(date, isNorthernHemisphere) {
  var month = ee.Date(date).get('month');
  var north = month.eq(12).or(month.lte(2)).multiply(4)
    .add(month.gte(3).and(month.lte(5)).multiply(1))
    .add(month.gte(6).and(month.lte(8)).multiply(2))
    .add(month.gte(9).and(month.lte(11)).multiply(3));
  var south = month.eq(12).or(month.lte(2)).multiply(2)
    .add(month.gte(3).and(month.lte(5)).multiply(3))
    .add(month.gte(6).and(month.lte(8)).multiply(4))
    .add(month.gte(9).and(month.lte(11)).multiply(1));
  return ee.Number(ee.Algorithms.If(isNorthernHemisphere, north, south));
}

function staticBandsForCity(roi) {
  var projection = {crs: CRS, scale: SCALE};
  var lonLat = ee.Image.pixelLonLat();
  var hw = ee.Image(ASSET_ROOT + 'global_CANYON_HWR').select('b1')
    .reproject(projection).rename('hw_raw');
  var lp = ee.Image(ASSET_ROOT + 'global_WTLUNIT_ROOF').select('b1')
    .reproject(projection).rename('lp_raw');
  var height = ee.Image(ASSET_ROOT + 'global_HT_ROOF').select('b1')
    .reproject(projection).rename('height_raw');
  var urban = ee.Image(ASSET_ROOT + 'global_PCT_URBAN').select('b1')
    .reproject(projection).rename('urban_raw');
  var svf = ee.Image.constant(1)
    .divide(hw.multiply(2).pow(2).add(1).sqrt())
    .rename('svf_raw');

  return ee.Image.cat([
    lonLat.select('longitude').rename('lon_raw'),
    lonLat.select('latitude').rename('lat_raw'),
    hw, lp, height, urban, svf,
    lczImage.reproject(projection).rename('lcz')
  ]).clip(roi);
}

function modisAngleBands(roi, date) {
  var dummy = ee.Image.constant([0, 0, 0, 0])
    .rename(['SolarZenith', 'SensorZenith', 'SolarAzimuth', 'SensorAzimuth'])
    .updateMask(ee.Image.constant(0));
  var modis = ee.ImageCollection('MODIS/061/MOD09GA')
    .filterBounds(roi)
    .filterDate(date, ee.Date(date).advance(1, 'day'))
    .select(['SolarZenith', 'SensorZenith', 'SolarAzimuth', 'SensorAzimuth'])
    .merge(ee.ImageCollection([dummy]))
    .mean()
    .multiply(0.01);

  var vza = modis.select('SensorZenith');
  var vaa = modis.select('SensorAzimuth').rename('vaa_raw');
  var saa = modis.select('SolarAzimuth').rename('saa_raw');
  var raaDifference = vaa.subtract(saa).abs();
  var raa = raaDifference.where(
    raaDifference.gt(180), ee.Image.constant(360).subtract(raaDifference)
  ).rename('raa_raw');
  var signedVza = vza.where(vaa.lt(0), vza.multiply(-1))
    .rename('vza_signed_raw');

  return ee.Image.cat([
    modis.select('SolarZenith').rename('sza_raw'),
    signedVza, saa, vaa, raa
  ]);
}

function era5Bands(cityLongitude, date) {
  var dummy = ee.Image.constant([0, 0, 0])
    .rename(['u_component_of_wind_10m', 'v_component_of_wind_10m',
      'surface_solar_radiation_downwards_hourly'])
    .updateMask(ee.Image.constant(0));

  var utcHour = ee.Number(10.5).subtract(ee.Number(cityLongitude).divide(15))
    .round();
  var targetUtcDate = ee.Date(date).advance(utcHour, 'hour');
  var era5 = ee.ImageCollection('ECMWF/ERA5_LAND/HOURLY')
    .filterDate(targetUtcDate, targetUtcDate.advance(1, 'hour'))
    .select(['u_component_of_wind_10m', 'v_component_of_wind_10m',
      'surface_solar_radiation_downwards_hourly'])
    .merge(ee.ImageCollection([dummy]))
    .mean();

  var u = era5.select('u_component_of_wind_10m');
  var v = era5.select('v_component_of_wind_10m');
  var wind = u.pow(2).add(v.pow(2)).sqrt().rename('wind_speed_raw');
  var solarRadiation = era5.select('surface_solar_radiation_downwards_hourly')
    .divide(3600).rename('sr_raw');
  return ee.Image.cat([wind, solarRadiation]);
}

var outputColumns = [
  'city', 'year', 'season', 'date',
  'lon_raw', 'lat_raw',
  'hw_raw', 'lp_raw', 'height_raw', 'urban_raw', 'svf_raw', 'lcz',
  'ndvi_raw',
  'sza_raw', 'vza_signed_raw', 'saa_raw', 'vaa_raw', 'raa_raw',
  'wind_speed_raw', 'sr_raw',
  'lst_diff_target', 'lst_original', 'lst_nadir',
  'suhi_target', 'suhii_original', 'suhii_nadir', 'suhii_uniform'
];

var totalTasks = 0;

targetTasks.forEach(function(item) {
  var cityName = item.city;
  var roi = cityConfigs[cityName];
  var cityLongitude = roi.centroid(10).coordinates().getNumber(0);
  var isNorthernHemisphere = roi.centroid(10).coordinates().getNumber(1).gte(0);
  var staticBands = staticBandsForCity(roi);

  item.years.forEach(function(year) {
    var lstDifference = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_LST_different');
    var ndvi = ee.Image(ASSET_ROOT + cityName + '_' + year + '_NDVI');
    var lstNadir = ee.Image(ASSET_ROOT + cityName + '_' + year + '_LST_Nadir');
    var lstOriginal = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_Original_LST');

    var suhiDifference = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_SUHI_different');
    var suhiiNadir = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_Nadir_SUHI');
    var suhiiOriginal = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_Original_SUHI');
    var suhiiUniform = ee.Image(
      ASSET_ROOT + cityName + '_' + year + '_SUHI_SIM_UNIFORM');

    var requiredDailyImages = [
      lstDifference, ndvi, lstNadir, lstOriginal
    ];
    var dateTokens = commonDates(requiredDailyImages);
    if (year === 2022) {
      dateTokens = dateTokens.removeAll(EXCLUDED_2022_DATES);
    }

    var cityYearRows = ee.FeatureCollection(dateTokens.map(function(dateToken) {
      dateToken = ee.String(dateToken);
      var date = ee.Date(dateToken.replace('_', '-', 'g'));
      var season = seasonForDate(date, isNorthernHemisphere);

      var ndviDay = bandForDate(ndvi, dateToken, 'ndvi_raw');
      var lstDifferenceDay = bandForDate(
        lstDifference, dateToken, 'lst_diff_target').multiply(-1);
      var lstOriginalDay = bandForDate(
        lstOriginal, dateToken, 'lst_original');
      var lstNadirDay = bandForDate(lstNadir, dateToken, 'lst_nadir');

      var suhiTargetDay = bandForDateZeroFill(
        suhiDifference, dateToken, 'suhi_target').multiply(-1);
      var suhiiOriginalDay = bandForDateZeroFill(
        suhiiOriginal, dateToken, 'suhii_original');
      var suhiiNadirDay = bandForDateZeroFill(
        suhiiNadir, dateToken, 'suhii_nadir');
      var suhiiUniformDay = bandForDateZeroFill(
        suhiiUniform, dateToken, 'suhii_uniform');

      var dailyImage = staticBands
        .addBands(ndviDay)
        .addBands(modisAngleBands(roi, date))
        .addBands(era5Bands(cityLongitude, date))
        .addBands([lstDifferenceDay, lstOriginalDay, lstNadirDay])
        .addBands([suhiTargetDay, suhiiOriginalDay, suhiiNadirDay, suhiiUniformDay]);

      var rowMetadata = ee.Dictionary()
        .set('city', cityName)
        .set('year', year)
        .set('season', season)
        .set('date', dateToken);

      return dailyImage.sample({
        region: roi,
        scale: SCALE,
        projection: CRS,
        geometries: false,
        dropNulls: true,
        tileScale: 16
      }).map(function(feature) {
        return ee.Feature(feature).set(rowMetadata);
      });
    })).flatten();

    var exportName = cityName + '_' + year + '_' + EXPORT_PREFIX;
    Export.table.toDrive({
      collection: cityYearRows,
      description: exportName,
      folder: DRIVE_FOLDER,
      fileNamePrefix: exportName,
      fileFormat: 'CSV',
      selectors: outputColumns
    });

    totalTasks++;
    print('Created export task: ' + exportName);
  });
});

print('Created ' + totalTasks + ' city-year CSV export tasks.');
print('Drive folder: ' + DRIVE_FOLDER);
print('Output columns:', outputColumns);