export interface Operator {
  id: string;
  name: string;
  code: string;
  overview?: string;
  website?: string;
}

export interface Pipeline {
  id: string;
  name: string;
  operator_id: string;
  operator: Operator;
  product: string;
  length: number;
  diameter?: string;
  status: string;
  commission_year?: number;
  source?: string;
  destination?: string;
  states?: string;
  description?: string;
  reference?: string;
  photo?: string;
  geometry: {
    type: "LineString";
    coordinates: number[][];
  };
}

export interface Refinery {
  id: string;
  name: string;
  operator_id: string;
  operator: Operator;
  location: string;
  capacity: number;
  products?: string;
  storage_capacity?: number;
  nearby_industries?: string;
  photos?: string[];
  timeline?: { year: number; event: string }[];
  geometry: {
    type: "Point";
    coordinates: number[];
  };
}

export interface Terminal {
  id: string;
  name: string;
  operator_id: string;
  operator: Operator;
  type: string;
  capacity?: number;
  geometry: {
    type: "Point";
    coordinates: number[];
  };
}

export interface CS {
  id: string;
  name: string;
  pipeline_id?: string;
  operator_id: string;
  operator: Operator;
  capacity?: string;
  geometry: {
    type: "Point";
    coordinates: number[];
  };
}

export interface CGS {
  id: string;
  name: string;
  operator_id: string;
  operator: Operator;
  connected_pipeline_id?: string;
  geometry: {
    type: "Point";
    coordinates: number[];
  };
}

export interface Valve {
  id: string;
  name: string;
  pipeline_id: string;
  geometry: {
    type: "Point";
    coordinates: number[];
  };
}
