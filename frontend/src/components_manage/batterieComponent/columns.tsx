"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  ArrowUpDown,
  Badge,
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
import EditBatterieModal from "./edit_batterie_modal";
import DeleteBatterieModal from "./delete_batterie_modal";
import { useAuth } from "@/hooks/useAuth";

const Shema = z.object({
  id: z.string().nullable(),
  fabricant: z.string().min(1, "Le fabricant est obligatoire"),
  model: z.string().min(1, "Le modèle est obligatoire"),
  technologie: z.string().optional().nullable(),
  capacity: z.number().positive("La capacité doit être positive"),
  tension: z.number().positive("La tension doit être positive"),
  dod: z.number().min(0).max(100),
  energie: z.number().positive(),
  rendement: z.number().min(0).max(100),
  life_duration: z.string().optional().nullable(),
  poids: z.number().optional().nullable(),
  longueur: z.number().optional().nullable(),
  largeur: z.number().optional().nullable(),
  hauteur: z.number().optional().nullable(),
  prix: z.number().optional().nullable(),
  is_public: z.boolean().optional(),
});

export type TableData = z.infer<typeof Shema>;

export const filterConfigs: Record<string, FilterConfig> = {
  fabricant: { type: "text" },
  model: { type: "text" },
  technologie: { type: "text" },
  capacity: { type: "number" },
  tension: { type: "number" },
  dod: { type: "number" },
  energie: { type: "number" },
  rendement: { type: "number" },
  life_duration: { type: "text" },
  poids: { type: "number" },
  longueur: { type: "number" },
  largeur: { type: "number" },
  hauteur: { type: "number" },
  prix: { type: "number" },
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
      <div className="font-medium text">{row.getValue("fabricant") ?? "-"}</div>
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
      <div className="font-medium text">{row.getValue("model") ?? "-"}</div>
    ),
  },
  {
    accessorKey: "technologie",
    id: "technologie",
    header: ({ column }) => (
      <FilterableHeader
        title="Technologie"
        column={column}
        columnId="technologie"
        config={filterConfigs.technologie}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="text-center">{row.getValue("technologie") ?? "-"}</div>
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
    accessorKey: "capacity",
    id: "capacity",
    header: ({ column }) => (
      <FilterableHeader
        title="Capacité (Ah)"
        column={column}
        columnId="capacity"
        config={filterConfigs.capacity}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="text-center font-mono text-sm">
        {row.getValue("capacity") ?? "-"}
      </div>
    ),
  },
  {
    accessorKey: "tension",
    id: "tension",
    header: ({ column }) => (
      <FilterableHeader
        title="Tension (V)"
        column={column}
        columnId="tension"
        config={filterConfigs.tension}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="text-center font-mono text-sm">
        {row.getValue("tension") ?? "-"}
      </div>
    ),
  },
  {
    accessorKey: "dod",
    id: "dod",
    header: ({ column }) => (
      <FilterableHeader
        title="DOD (%)"
        column={column}
        columnId="dod"
        config={filterConfigs.dod}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="text-center font-mono text-sm">
        {row.getValue("dod") ?? "-"}
      </div>
    ),
  },
  {
    accessorKey: "energie",
    id: "energie",
    header: ({ column }) => (
      <FilterableHeader
        title="Énergie (Wh)"
        column={column}
        columnId="energie"
        config={filterConfigs.energie}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="text-center font-mono text-sm">
        {row.getValue("energie") ?? "-"}
      </div>
    ),
  },
  {
    accessorKey: "rendement",
    id: "rendement",
    header: ({ column }) => (
      <FilterableHeader
        title="Rendement (%)"
        column={column}
        columnId="rendement"
        config={filterConfigs.rendement}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="text-center font-mono text-sm">
        {row.getValue("rendement") ?? "-"}
      </div>
    ),
  },
  {
    accessorKey: "life_duration",
    id: "life_duration",
    header: ({ column }) => (
      <FilterableHeader
        title="Durée de vie"
        column={column}
        columnId="life_duration"
        config={filterConfigs.life_duration}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="text-center">{row.getValue("life_duration") ?? "-"}</div>
    ),
  },
  {
    accessorKey: "prix",
    id: "prix",
    header: ({ column }) => (
      <FilterableHeader
        title="Prix (FCFA)"
        column={column}
        columnId="prix"
        config={filterConfigs.prix}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="text-center font-mono text-sm">
        {row.getValue("prix") ?? "-"}
      </div>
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
                disabled={
                  component?.is_public && user?.id !== component?.id_owner
                }
              >
                <Edit className="h-4 w-4 mr-1" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer text-red-600"
                onClick={() => setDeleteOpen((prev) => !prev)}
                disabled={
                  component?.is_public && user?.id !== component?.id_owner
                }
              >
                <Trash className="h-4 w-4 mr-1  text-red-600" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <EditBatterieModal
            open={openEdit}
            setOpen={setEditOpen}
            idComponent={component.id}
          />
          <DeleteBatterieModal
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
