// src/components_manage/regulatorComponent/index.tsx
"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  ArrowUpDown,
  Edit,
  Filter,
  FilterX,
  MoreHorizontal,
  Trash,
} from "lucide-react";
import { z } from "zod";
import {
  FilterComponent,
  type FilterConfig,
  type FilterValue,
} from "@/components/table-filters";
import { useState } from "react";
import EditRegulatorModal from "./edit_regulator_modal";
import DeleteRegulatorModal from "./delete_regulator_modal";
import { useAuth } from "@/hooks/useAuth";

const Shema = z.object({
  id: z.string().nullable(),
  fabricant: z.string().min(1, "Le fabricant est obligatoire"),
  model: z.string().min(1, "Le modèle est obligatoire"),
  dimension_longueur: z.number().positive().optional().nullable(),
  dimension_largeur: z.number().positive().optional().nullable(),
  dimension_hauteur: z.number().positive().optional().nullable(),
  poids: z.number().positive().optional().nullable(),
  prix: z.number().optional().nullable(),
  id_owner: z.string().optional(),
  tension_systeme: z.string().min(1, "La tension système est obligatoire"),
  courant_charge_max: z.number().positive().optional().nullable(),
  puissance_pv_max: z.number().positive().optional().nullable(),
  entree_pv_max: z.number().positive().optional().nullable(),
  rendement: z.number().positive().optional().nullable(),
  is_public: z.boolean().optional(),
});

type TableData = z.infer<typeof Shema>;

export const filterConfigs: Record<string, FilterConfig> = {
  fabricant: { type: "text" },
  model: { type: "text" },
  dimension_module_longueur: { type: "number" },
  dimension_module_largeur: { type: "number" },
  dimension_module_hauteur: { type: "number" },
  poids: { type: "number" },
  prix: { type: "number" },
  id_owner: { type: "text" },
  tension_systeme: { type: "text" },
  courant_charge_max: { type: "number" },
  puissance_pv_max: { type: "number" },
  entree_pv_max: { type: "number" },
  rendement: { type: "number" },
  is_public: { type: "boolean" },
};

const FilterableHeader = ({
  title,
  column,
  columnId,
  config,
  filters,
  onFilterChange,
}: {
  title: string;
  column: any;
  columnId: string;
  config: FilterConfig;
  filters: Record<string, FilterValue>;
  onFilterChange: (columnId: string, value: FilterValue | null) => void;
}) => {
  const [showFilter, setShowFilter] = useState(false);
  const hasFilter =
    filters[columnId] &&
    Object.values(filters[columnId]).some(
      (v) =>
        v !== null &&
        v !== undefined &&
        v !== "" &&
        !(Array.isArray(v) && v.length === 0)
    );

  return (
    <div className="relative">
      <div className="flex items-center justify-between group">
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting?.(column.getIsSorted() === "asc")}
          className="text-sm font-semibold tracking-wider hover:bg-gray-50 flex-1 justify-start hover:cursor-pointer"
        >
          {title}
          <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowFilter(!showFilter)}
          className={`ml-2 h-8 w-8 p-0 
            hover:cursor-pointer

            ${
              hasFilter
                ? "text-blue-600 bg-blue-50"
                : "text-gray-400 hover:text-gray-600"
            }`}
        >
          {hasFilter ? (
            <FilterX className="h-4 w-4" />
          ) : (
            <Filter className="h-4 w-4" />
          )}
        </Button>
      </div>
      {showFilter && (
        <FilterComponent
          column={column}
          filterValue={filters[columnId] || null}
          onFilterChange={(value: any) => onFilterChange(columnId, value)}
          onClose={() => setShowFilter(false)}
          columnType={config.type}
          enumOptions={config.options}
        />
      )}
    </div>
  );
};

export const createColumns = <T extends Record<string, any>>(
  filters: Record<string, FilterValue>,
  onFilterChange: (columnId: string, value: FilterValue | null) => void
): ColumnDef<T>[] => [
  {
    accessorKey: "fabricant",
    id: "fabricant",
    header: ({ column }) => (
      <FilterableHeader
        title="Fabricant"
        column={column}
        columnId="fabricant"
        config={filterConfigs.fabricant}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="font-medium text-center">{row.getValue("fabricant")}</div>
    ),
  },
  {
    accessorKey: "model",
    id: "model",
    header: ({ column }) => (
      <FilterableHeader
        title="Modèle"
        column={column}
        columnId="model"
        config={filterConfigs.model}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="font-medium text-center ">{row.getValue("model")}</div>
    ),
  },
  {
    accessorKey: "is_public",
    id: "is_public",
    header: ({ column }) => (
      <FilterableHeader
        title="Statut"
        column={column}
        columnId="is_public"
        config={filterConfigs.is_public}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => {
      const is_public = row.getValue("is_public") as boolean;
      return (
        <div className="flex justify-center">
          <Badge
            className={`${
              is_public
                ? "bg-green-100 text-green-900"
                : "bg-red-100 text-red-900"
            } border-0`}
          >
            {is_public ? "Public" : "Non public"}
          </Badge>
        </div>
      );
    },
  },
   {
    accessorKey: "tension_systeme",
    id: "tension_systeme",
    header: ({ column }) => (
      <FilterableHeader
        title="Tension système"
        column={column}
        columnId="tension_systeme"
        config={filterConfigs.fabricant}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="font-medium text-center">{row.getValue("tension_systeme")}</div>
    ),
  },
  {
    id: "actions",
    header: () => (
      <div className="text-sm font-semibold tracking-wider text-center">
        Actions
      </div>
    ),
    cell: ({ row }) => {
      const component = row.original;
      const [openEdit, setEditOpen] = useState(false);
      const [openDelete, setDeleteOpen] = useState(false);
        const { user } = useAuth();
      return (
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 hover:cursor-pointer"
              >
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => setEditOpen((prev) => !prev)}
                disabled={component?.is_public&&user?.id!==component?.id_owner}
              >
                <Edit className="h-4 w-4 mr-1" />
                Modifier
              </DropdownMenuItem>

              <DropdownMenuItem
                className="cursor-pointer text-red-600"
                onClick={() => setDeleteOpen((prev) => !prev)}
                disabled={component?.is_public&&user?.id!==component?.id_owner}
              >
                <Trash className="h-4 w-4 mr-1  text-red-600" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <EditRegulatorModal
            open={openEdit}
            setOpen={setEditOpen}
            idComponent={component.id}
          />
          <DeleteRegulatorModal
            open={openDelete}
            setOpen={setDeleteOpen}
            idComponent={component.id}
          />
        </div>
      );
    },
  },
];

export { Shema };
export type { TableData };
