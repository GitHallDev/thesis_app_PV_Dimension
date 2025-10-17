// src/components_manage/cellPVComponent/index.tsx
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
import ChangeUserStatusModal from "./change_user_status_modal";
// import EditPvModuleModal from "./edit_pv_module_modal";
// import DeletePvModuleModal from "./delete_pv_module_modal";

const Shema = z.object({
  id: z.string().nullable(),
  nom: z.string().min(1, "Le nom est obligatoire"),
  prenom: z.string().min(1, "Le prénom est obligatoire"),
  email: z.string().email("Email invalide"),
  entreprise: z.string().optional().nullable(),
  type: z.enum(["admin", "utilisateur"]),
  statut: z.boolean(),
  createdAt: z.string().datetime(),
});
type TableData = z.infer<typeof Shema>;

export const filterConfigs: Record<string, FilterConfig> = {
  nom: { type: "text" },
  prenom: { type: "text" },
  email: { type: "text" },
  entreprise: { type: "text" },
  type: {
    type: "enum",
    options: ["admin", "utilisateur"],
  },
  statut: { type: "boolean" },
  createdAt: { type: "text" },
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
    accessorKey: "nom",
    id: "nom",
    header: ({ column }) => (
      <FilterableHeader
        title="Nom"
        column={column}
        columnId="nom"
        config={filterConfigs.nom}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="font-medium text">{row.getValue("nom") ?? "-"}</div>
    ),
  },
  {
    accessorKey: "prenom",
    id: "prenom",
    header: ({ column }) => (
      <FilterableHeader
        title="Prénom"
        column={column}
        columnId="prenom"
        config={filterConfigs.prenom}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="font-medium text">{row.getValue("prenom") ?? "-"}</div>
    ),
  },
  {
    accessorKey: "email",
    id: "email",
    header: ({ column }) => (
      <FilterableHeader
        title="Email"
        column={column}
        columnId="email"
        config={filterConfigs.email}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="font-medium text">{row.getValue("email") ?? "-"}</div>
    ),
  },
  {
    accessorKey: "entreprise",
    id: "entreprise",
    header: ({ column }) => (
      <FilterableHeader
        title="Entreprise"
        column={column}
        columnId="entreprise"
        config={filterConfigs.entreprise}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => (
      <div className="font-medium text">
        {row.getValue("entreprise") ?? "-"}
      </div>
    ),
  },
  //   {
  //     accessorKey: "type",
  //     id: "type",
  //     header: ({ column }) => (
  //       <FilterableHeader
  //         title="Type"
  //         column={column}
  //         columnId="type"
  //         config={filterConfigs.type}
  //         filters={filters}
  //         onFilterChange={onFilterChange}
  //       />
  //     ),
  //     cell: ({ row }) => {
  //       const type = row.getValue("type") as string;
  //       return (
  //         <div className="flex justify-center">
  //           <Badge
  //             className={`${
  //               type === "admin"
  //                 ? "bg-purple-100 text-purple-900"
  //                 : "bg-gray-100 text-gray-900"
  //             } border-0`}
  //           >
  //             {type}
  //           </Badge>
  //         </div>
  //       );
  //     },
  //   },
  {
    accessorKey: "statut",
    id: "statut",
    header: ({ column }) => (
      <FilterableHeader
        title="Statut"
        column={column}
        columnId="statut"
        config={filterConfigs.statut}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => {
      const statut = row.getValue("statut") as boolean;
      return (
        <div className="flex justify-center">
          <Badge
            className={`${
              statut
                ? "bg-green-100 text-green-800 border-green-200"
                : "bg-red-100 text-red-800 border-red-200"
            }`}
          >
            {statut ? "Actif" : "Inactif"}
          </Badge>
        </div>
      );
    },
  },
  {
    accessorKey: "createdAt",
    id: "createdAt",
    header: ({ column }) => (
      <FilterableHeader
        title="Créé le"
        column={column}
        columnId="createdAt"
        config={filterConfigs.createdAt}
        filters={filters}
        onFilterChange={onFilterChange}
      />
    ),
    cell: ({ row }) => {
      const value = row.getValue("createdAt") as string;
      return (
        <div className="text-center font-mono text-sm">
          {value ? new Date(value).toLocaleDateString("fr-FR") : "-"}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: () => (
      <div className="text-sm font-semibold tracking-wider text-center">
        Actions
      </div>
    ),
    cell: ({ row }) => {
      const user = row.original;
      //   const [openEdit, setEditOpen] = useState(false);
      const [openChangeStatut, setChangeStatutOpen] = useState(false);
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
                onClick={() => setChangeStatutOpen((prev) => !prev)}
              >
                <Edit className="h-4 w-4 mr-1" />
                changer statut
              </DropdownMenuItem>

              {/* <DropdownMenuItem
                className="cursor-pointer text-red-600"
                onClick={() => setDeleteOpen((prev) => !prev)}
              >
                <Trash className="h-4 w-4 mr-1  text-red-600" />
                Supprimer
              </DropdownMenuItem> */}
            </DropdownMenuContent>
          </DropdownMenu>
          {/* Uncomment and adapt modals when ready */}
          <ChangeUserStatusModal
            open={openChangeStatut}
            setOpen={setChangeStatutOpen}
            userId={user.id}
            currentStatus={user?.statut}
          />
          {/* <EditUserModal
            open={openEdit}
            setOpen={setEditOpen}
            userId={user.id}
          />

          <DeleteUserModal
            open={openDelete}
            setOpen={setDeleteOpen}
            userId={user.id}
          /> */}
        </div>
      );
    },
  },
];

export { Shema };
export type { TableData };
