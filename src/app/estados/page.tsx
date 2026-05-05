'use client'

import { ConfirmModal, CreateStatementModal, ExchangeRateModal, LineModal, SectionModal } from './components/StatementModals'
import { StatementDetail } from './components/StatementDetail'
import { StatementsSidebar } from './components/StatementsSidebar'
import { useEstadosPage } from './hooks/useEstadosPage'

export default function EstadosPage() {
  const p = useEstadosPage()

  return (
    <div className="flex flex-1 overflow-hidden bg-slate-950 relative">
      <StatementsSidebar
        filtered={p.filtered}
        isLoading={p.isLoading}
        selectedId={p.selectedId}
        search={p.search}
        statusFilter={p.statusFilter}
        propertiesLoading={p.propertyState.propertiesLoading}
        trashMode={p.trashMode}
        trashStatements={p.trashStatements}
        trashLoading={p.trashLoading}
        onRefresh={() => { p.refetch(); if (p.trashMode) p.refetchTrash() }}
        onOpenCreate={p.handleOpenCreate}
        onSearchChange={p.setSearch}
        onStatusFilterChange={p.setStatusFilter}
        onSelectStatement={p.handleSelectStatement}
        onToggleTrash={p.handleToggleTrash}
        onRestore={(id) => p.restoreStmt.mutate(id)}
        onPermanentDelete={p.handlePermanentDelete}
      />

      {p.selectedId && (
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <StatementDetail
            selectedStmt={p.selectedStmt}
            loadingDetail={p.loadingDetail}
            publishPending={p.publishStmt.isPending}
            onPublishToggle={(id, status) => p.publishStmt.mutate({ id, status })}
            onEditExchangeRate={p.handleOpenExchangeRateModal}
            onAddSection={p.setAddSectionFor}
            onConfirmDeleteStatement={p.handleTrashStatement}
            onClose={() => p.handleSelectStatement(p.selectedId!)}
            onOpenLineForm={p.handleOpenLineForm}
            onEditLine={p.handleOpenEditLine}
            onConfirmDeleteSection={p.handleDeleteSection}
            onConfirmDeleteLine={p.handleDeleteLine}
          />
        </div>
      )}

      <CreateStatementModal
        open={p.showCreate}
        form={p.stmtForm}
        error={p.stmtError}
        isPending={p.createStmt.isPending}
        propertyState={p.propertyState}
        onClose={p.handleCloseCreate}
        onSubmit={p.handleCreateStmt}
        onChange={p.setStmtField}
      />

      <SectionModal
        open={p.addSectionFor !== null}
        form={p.sectionForm}
        error={p.sectionError}
        isPending={p.createSection.isPending}
        onClose={p.handleCloseSection}
        onSubmit={p.handleCreateSection}
        onChange={p.setSectionField}
      />

      <LineModal
        open={p.addLineFor !== null}
        form={p.lineForm}
        error={p.lineError}
        isPending={p.createLine.isPending}
        sectionId={p.addLineFor}
        categories={p.expenseCategories}
        driveFiles={p.activeCategory?.drive_files}
        propertyName={p.selectedStmt?.property_name}
        propertyCode={(p.selectedStmt?.property_nom_code || p.selectedStmt?.property_code || '').slice(0, 3)}
        canManage={p.canManage}
        sectionPeriodStart={p.sectionPeriodStart}
        sectionPeriodEnd={p.sectionPeriodEnd}
        onClose={p.handleCloseLine}
        onSubmit={p.handleCreateLine}
        onChange={p.setLineField}
      />

      <LineModal
        open={p.editLineId !== null}
        title="Editar línea"
        form={p.lineForm}
        error={p.lineError}
        isPending={p.updateLine.isPending}
        sectionId={null}
        categories={p.expenseCategories}
        driveFiles={p.activeCategory?.drive_files}
        propertyName={p.selectedStmt?.property_name}
        propertyCode={(p.selectedStmt?.property_nom_code || p.selectedStmt?.property_code || '').slice(0, 3)}
        canManage={p.canManage}
        onClose={p.handleCloseLine}
        onSubmit={p.handleEditLine}
        onChange={p.setLineField}
      />

      <ExchangeRateModal
        open={p.showExchangeRateModal}
        value={p.exchangeRateValue}
        error={p.exchangeRateError}
        isPending={p.updateExchangeRate.isPending}
        onClose={p.handleCloseExchangeRateModal}
        onChange={p.setExchangeRateValue}
        onSubmit={p.handleSubmitExchangeRate}
      />

      <ConfirmModal
        open={p.confirm !== null}
        payload={p.confirm}
        onClose={() => p.setConfirm(null)}
      />
    </div>
  )
}
