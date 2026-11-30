const baseURL='https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/';
export const sources=[
 ['DoD MIRTA public points',baseURL+'MIRTA_Points_A_view/FeatureServer/0','Loaded · 831 site records','DoD-derived, Esri-hosted public view. Only isCui = No. Includes administrative status, not readiness.'],
 ['DoD MIRTA public boundaries',baseURL+'MIRTA_Polygons_A_view/FeatureServer/0','Candidate · installation footprints','Polygon companion for context at local zoom. Sites are not necessarily unique bases.'],
 ['BTS / NTAD Military Bases','https://services.arcgis.com/xOi1kZaI0eWDREZv/arcgis/rest/services/NTAD_Military_Bases/FeatureServer/0','Candidate · alternate boundaries','USDOT-hosted DoD geography. FY2024 source; 2025 publication. Not a complete global inventory.'],
 ['FAA Airports','https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/US_Airport/FeatureServer/0','Loaded · 291 U.S./territory MIL-coded airfields','FAA-hosted; restricted to U.S., Guam and Wake Island. MIL filter excludes other codes and joint-use possibilities. Metadata effective-date text is from 2021.'],
 ['FAA Runways','https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/Runways/FeatureServer','Candidate · runway geometry','Airport context at close zoom. Geometry does not establish military use or current availability.'],
 ['NGA World Port Index','https://vcps.nga.mil/nauticalpubs-feature/rest/services/WPI/World_Port_Index_Viewer/FeatureServer/0','Candidate · ports and harbors','General port reference. A port entry does not establish military use, ship presence or supply stocks.'],
 ['Esri Dark Gray Canvas','https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer','Loaded · basemap','Neutral geographic context. The companion World_Dark_Gray_Reference service provides labels.']
];
