// src/models/index.js

import Configuration from "./configuration";
import SimulationTimeseries from "./simulation_timeseries";
import SimulationRun from "./simulation_run";
// import Project from "./project";
// const SimulationResult = require("./simulation_result");

Configuration.hasMany(SimulationRun, { foreignKey: "configuration_id" });
SimulationRun.belongsTo(Configuration, { foreignKey: "configuration_id" });

// SimulationRun.hasOne(SimulationResult,{foreignKey:"simulation_run_id"});
// SimulationResult.belongsTo(SimulationRun,{foreignKey:"simulation_run_id"});

SimulationRun.hasMany(SimulationTimeseries,{foreignKey:"simulation_run_id"});
SimulationTimeseries.belongsTo(SimulationRun,{foreignKey:"simulation_run_id"});
