<template>
  <div class="page">
    <div class="page-header">
      <div class="d-flex align-items-center gap-2">
        <mdicon name="calendar-range" size="24" />
        <div>
          <h6 class="mb-0">Daily Sales</h6>
          <small class="text-muted">Per-day totals and staff cash</small>
        </div>
      </div>
      <button v-if="!isStaffOnly" class="btn btn-primary btn-sm" @click="startAddRow" :disabled="addingRow">Add</button>
    </div>

    <div class="filters mb-2">
      <select class="form-select form-select-sm" v-model="viewMode">
        <option value="all">All</option>
        <option value="daily">Daily</option>
        <option value="weekly">Weekly</option>
        <option value="monthly">Monthly</option>
      </select>
      <select class="form-select form-select-sm" v-model.number="itemsPerPage">
        <option :value="5">5</option>
        <option :value="10">10</option>
        <option :value="25">25</option>
      </select>
      <small class="text-muted">{{ filteredSales.length }} records</small>
    </div>

    <div class="table-responsive">
      <table class="table table-sm align-middle">
        <thead>
          <tr>
            <th>Date</th>
            <th>COH ({{ staffLabels[0] }})</th>
            <th>COH ({{ staffLabels[1] }})</th>
            <th>GCash ({{ staffLabels[0] }})</th>
            <th>GCash ({{ staffLabels[1] }})</th>
            <th v-if="!isStaffOnly">Senior</th>
            <th>Expense</th>
            <th v-if="!isStaffOnly">Total GCash</th>
            <th v-if="!isStaffOnly">Total COH</th>
            <th v-if="!isStaffOnly">Total Sales</th>
            <th v-if="!isStaffOnly">POS COH</th>
            <th v-if="!isStaffOnly">Actual COH</th>
            <th v-if="!isStaffOnly">Kulang</th>
            <th v-if="!isStaffOnly">Short</th>
            <th v-if="!isStaffOnly">Sales Needed</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="addingRow" class="table-warning">
            <td><input type="date" class="form-control form-control-sm" v-model="newRow.record_date" :disabled="isStaffOnly" /></td>
            <td><input type="number" class="form-control form-control-sm" v-model.number="newRowStaff(0).cash_on_hand" @input="updateNewRowTotals" /></td>
            <td><input type="number" class="form-control form-control-sm" v-model.number="newRowStaff(1).cash_on_hand" @input="updateNewRowTotals" /></td>
            <td><input type="number" class="form-control form-control-sm" v-model.number="newRowStaff(0).gcash" @input="updateNewRowTotals" /></td>
            <td><input type="number" class="form-control form-control-sm" v-model.number="newRowStaff(1).gcash" @input="updateNewRowTotals" /></td>
            <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" v-model.number="newRow.senior_discount" disabled /></td>
            <td><input type="number" class="form-control form-control-sm" v-model.number="newRow.expense" /></td>
            <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" :value="totalGcash(newRow)" disabled /></td>
            <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" :value="totalCoh(newRow)" disabled /></td>
            <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" :value="calcTotalSales(newRow)" disabled /></td>
            <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" v-model.number="newRow.pos_cash_on_hand" disabled /></td>
            <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" v-model.number="newRow.actual_cash_on_hand" /></td>
            <td v-if="!isStaffOnly">{{ formatNumber(totalCoh(newRow) - newRow.actual_cash_on_hand) }}</td>
            <td v-if="!isStaffOnly">{{ formatNumber(calcTotalSales(newRow) - newRow.pos_cash_on_hand) }}</td>
            <td v-if="!isStaffOnly" class="text-center">
              <span class="badge bg-light text-dark">{{ formatNumber(calcSalesNeeded(newRow)) }}</span>
            </td>
            <td class="text-center">
              <div class="btn-group btn-group-sm">
                <button class="btn btn-success" @click="saveRow" :disabled="saving">Save</button>
                <button class="btn btn-outline-secondary" @click="cancelRow" :disabled="saving">Cancel</button>
              </div>
            </td>
          </tr>

          <tr v-for="entry in paginatedSales" :key="entry.id">
            <template v-if="editingId === entry.id && editingEntry">
              <td><input type="date" class="form-control form-control-sm" v-model="editingEntry.record_date" :disabled="isStaffOnly" /></td>
              <td><input type="number" class="form-control form-control-sm" v-model.number="editingStaff(0).cash_on_hand" @input="updateEditTotals" /></td>
              <td><input type="number" class="form-control form-control-sm" v-model.number="editingStaff(1).cash_on_hand" @input="updateEditTotals" /></td>
              <td><input type="number" class="form-control form-control-sm" v-model.number="editingStaff(0).gcash" @input="updateEditTotals" /></td>
              <td><input type="number" class="form-control form-control-sm" v-model.number="editingStaff(1).gcash" @input="updateEditTotals" /></td>
              <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" v-model.number="editingEntry.senior_discount" disabled /></td>
              <td><input type="number" class="form-control form-control-sm" v-model.number="editingEntry.expense" /></td>
              <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" :value="totalGcash(editingEntry)" disabled /></td>
              <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" :value="totalCoh(editingEntry)" disabled /></td>
              <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" :value="calcTotalSales(editingEntry)" disabled /></td>
              <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" v-model.number="editingEntry.pos_cash_on_hand" disabled /></td>
              <td v-if="!isStaffOnly"><input type="number" class="form-control form-control-sm" v-model.number="editingEntry.actual_cash_on_hand" /></td>
              <td v-if="!isStaffOnly">{{ formatNumber(editingEntry.total_cash_on_hand - editingEntry.actual_cash_on_hand) }}</td>
              <td v-if="!isStaffOnly">{{ formatNumber(editingEntry.total_sales - editingEntry.pos_cash_on_hand) }}</td>
              <td v-if="!isStaffOnly" class="text-center">
                <span class="badge bg-light text-dark">{{ formatNumber(calcSalesNeeded(editingEntry)) }}</span>
              </td>
              <td class="text-center">
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-success" @click="saveEdit" :disabled="saving">Save</button>
                  <button class="btn btn-outline-secondary" @click="cancelEdit" :disabled="saving">Cancel</button>
                </div>
              </td>
            </template>
            <template v-else>
              <td>{{ formatDate(entry.record_date) }}</td>
              <td>{{ formatNumber(staffField(entry, 0, 'cash_on_hand')) }}</td>
              <td>{{ formatNumber(staffField(entry, 1, 'cash_on_hand')) }}</td>
              <td>{{ formatNumber(staffField(entry, 0, 'gcash')) }}</td>
              <td>{{ formatNumber(staffField(entry, 1, 'gcash')) }}</td>
              <td v-if="!isStaffOnly">{{ formatNumber(entry.senior_discount) }}</td>
              <td>{{ formatNumber(entry.expense) }}</td>
              <td v-if="!isStaffOnly">{{ formatNumber(totalGcash(entry)) }}</td>
              <td v-if="!isStaffOnly">{{ formatNumber(totalCoh(entry)) }}</td>
              <td v-if="!isStaffOnly">{{ formatNumber(calcTotalSales(entry)) }}</td>
              <td v-if="!isStaffOnly">{{ formatNumber(entry.pos_cash_on_hand) }}</td>
              <td v-if="!isStaffOnly">{{ formatNumber(entry.actual_cash_on_hand) }}</td>
              <td v-if="!isStaffOnly">{{ formatNumber(entry.total_cash_on_hand - entry.actual_cash_on_hand) }}</td>
              <td v-if="!isStaffOnly">{{ formatNumber(entry.total_sales - entry.pos_cash_on_hand) }}</td>
              <td v-if="!isStaffOnly" class="text-center">
                <span class="badge bg-light text-dark">{{ formatNumber(calcSalesNeeded(entry)) }}</span>
              </td>
              <td class="text-center">
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-primary" @click="startEdit(entry)">✏️</button>
                  <button v-if="!isStaffOnly" class="btn btn-outline-danger" @click="deleteEntry(entry.id)">✖️</button>
                </div>
              </td>
            </template>
          </tr>
          <tr v-if="filteredSales.length === 0">
            <td colspan="18" class="text-center text-muted py-4">No daily sales entries yet.</td>
          </tr>
          <tr v-else class="table-secondary fw-bold" v-if="!isStaffOnly">
            <td>Total</td>
            <td>{{ formatNumber(totalColumn('staff_coh_0')) }}</td>
            <td>{{ formatNumber(totalColumn('staff_coh_1')) }}</td>
            <td>{{ formatNumber(totalColumn('staff_gcash_0')) }}</td>
            <td>{{ formatNumber(totalColumn('staff_gcash_1')) }}</td>
            <td v-if="!isStaffOnly">{{ formatNumber(totalColumn('senior_discount')) }}</td>
            <td>{{ formatNumber(totalColumn('expense')) }}</td>
            <td v-if="!isStaffOnly">{{ formatNumber(totalColumn('total_gcash')) }}</td>
            <td v-if="!isStaffOnly">{{ formatNumber(totalColumn('total_coh')) }}</td>
            <td v-if="!isStaffOnly">{{ formatNumber(totalColumn('total_sales')) }}</td>
            <td v-if="!isStaffOnly">{{ formatNumber(totalColumn('pos_cash_on_hand')) }}</td>
            <td v-if="!isStaffOnly">{{ formatNumber(totalColumn('actual_cash_on_hand')) }}</td>
            <td v-if="!isStaffOnly">{{ formatNumber(totalColumn('kulang_remit')) }}</td>
            <td v-if="!isStaffOnly">{{ formatNumber(totalColumn('short')) }}</td>
            <td>{{ formatNumber(totalColumn('sales_needed')) }}</td>
            <td></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { ref, onBeforeMount, computed, watch } from 'vue'
import addDailySales from '@/composables/dailySales/addDailySales'
import getDailySales from '@/composables/dailySales/getDailySales'
import updateDailySales from '@/composables/dailySales/updateDailySales'
import deleteDailySales from '@/composables/dailySales/deleteDailySales'
import getAllAccounts from '@/composables/auth/getAllAccounts'
import getSalesReport from '@/composables/reports/getSalesReport'
import getSettings from '@/composables/settings/getSettings'
import store from '@/store'

export default {
  name: 'DailySalesMobile',
  setup() {
    const salesGoal = ref(2000)
    const dailySales = ref([])
    const staffList = ref([])
    const loading = ref(false)
    const saving = ref(false)
    const addingRow = ref(false)
    const dailySalesLoaded = ref(false)
    const viewMode = ref('all')
    const baseDate = ref(new Date())
    const itemsPerPage = ref(10)
    const currentPage = ref(1)
    const editingId = ref(null)
    const editingEntry = ref(null)
    const isStaffOnly = ref(false)

    const newRow = ref({
      record_date: new Date().toISOString().split('T')[0],
      total_sales: 0,
      total_cash_on_hand: 0,
      total_gcash: 0,
      senior_discount: 0,
      expense: 0,
      pos_cash_on_hand: 0,
      actual_cash_on_hand: 0,
      cash_goal: 0,
      cash_needed_for_goal: 0,
      staff_cash_entries: []
    })

    const fetchStaff = async () => {
      const token = localStorage.getItem('token')
      const { response, error } = await getAllAccounts(token)
      if (error.value !== null) return
      const accounts = Array.isArray(response.value?.userInfo)
        ? response.value.userInfo
        : Array.isArray(response.value)
          ? response.value
          : []
      staffList.value = accounts.filter((u) => u.role === 'Staff')
    }

    const fetchDailySales = async () => {
      loading.value = true
      const token = localStorage.getItem('token')
      const { response, error } = await getDailySales(token)
      if (error.value === null && Array.isArray(response.value)) {
        dailySales.value = response.value
      }
      dailySalesLoaded.value = true
      loading.value = false
    }

    const fetchSettings = async () => {
      const token = localStorage.getItem('token')
      const { response, error } = await getSettings(token)
      if (error.value === null && Array.isArray(response.value) && response.value.length > 0) {
        salesGoal.value = response.value[0].daily_sales_goal || 0
      }
    }

    const baseDateInput = computed({
      get: () => dateKey(baseDate.value),
      set: (val) => {
        baseDate.value = val ? new Date(val) : new Date()
      }
    })

    const ensureNewRowStaffLength = () => {
      while (newRow.value.staff_cash_entries.length < 2) {
        newRow.value.staff_cash_entries.push({
          staff_id: staffList.value[newRow.value.staff_cash_entries.length]?.id || null,
          cash_on_hand: 0,
          gcash: 0
        })
      }
    }

    const newRowStaff = (idx) => {
      if (!newRow.value.staff_cash_entries[idx]) {
        newRow.value.staff_cash_entries[idx] = {
          staff_id: staffList.value[idx]?.id || null,
          cash_on_hand: 0,
          gcash: 0
        }
      }
      return newRow.value.staff_cash_entries[idx]
    }

    const startAddRow = async () => {
      if (addingRow.value) return
      editingId.value = null
      editingEntry.value = null
      addingRow.value = true
      await fetchDailySales()
      newRow.value = {
        record_date: new Date().toISOString().split('T')[0],
        total_sales: 0,
        total_cash_on_hand: 0,
        total_gcash: 0,
        senior_discount: 0,
        expense: 0,
        pos_cash_on_hand: 0,
        actual_cash_on_hand: 0,
        cash_goal: 0,
        cash_needed_for_goal: 0,
        staff_cash_entries: []
      }
      ensureNewRowStaffLength()
      await prefillRowFromDate(newRow.value.record_date)
      updateNewRowTotals()
    }

    const saveRow = async () => {
      saving.value = true
      const token = localStorage.getItem('token')
      const payload = { ...newRow.value }
      updateNewRowTotals()
      payload.cash_needed_for_goal = calcSalesNeeded(newRow.value)
      payload.staff_cash_entries = (payload.staff_cash_entries || []).map((s, idx) => ({
        staff_id: s.staff_id ?? staffList.value[idx]?.id ?? null,
        cash_on_hand: s.cash_on_hand || 0,
        gcash: s.gcash || 0
      }))
      payload.staff_cash_entries = (payload.staff_cash_entries || []).filter((s) => s.staff_id)
      const { error } = await addDailySales(payload, token)
      saving.value = false
      if (error.value === null) {
        addingRow.value = false
        await fetchDailySales()
      }
    }

    const cancelRow = () => {
      addingRow.value = false
      editingId.value = null
      editingEntry.value = null
    }

    const dateKey = (val) => {
      if (!val) return ''
      return new Date(val).toISOString().split('T')[0]
    }

    const prefillRowFromDate = async (dateStr, targetRow = newRow.value) => {
      const key = dateKey(dateStr)
      if (!key) return

      const match = dailySales.value.find((e) => dateKey(e.record_date) === key)
      const salesMetrics = await fetchSalesMetrics(key)
      if (!match && !salesMetrics) return

      const staffEntries =
        (match?.staffCashEntries || match?.staff_cash_entries || []).slice(0, 2).map((entry) => ({
          staff_id: entry.staff_id,
          cash_on_hand: entry.cash_on_hand || 0,
          gcash: entry.gcash || 0
        })) || []

      if (staffEntries.length === 0 && salesMetrics?.staffEntries) {
        staffEntries.push(
          ...salesMetrics.staffEntries.slice(0, 2).map((e) => ({
            staff_id: e.staff_id,
            cash_on_hand: e.cash_on_hand || 0,
            gcash: e.gcash || 0
          }))
        )
      }

      Object.assign(targetRow, {
        record_date: key,
        total_sales: salesMetrics?.total_sales ?? match?.total_sales ?? 0,
        total_cash_on_hand: salesMetrics?.total_cash_on_hand ?? match?.total_cash_on_hand ?? 0,
        total_gcash: salesMetrics?.total_gcash ?? match?.total_gcash ?? 0,
        senior_discount: salesMetrics?.senior_discount ?? match?.senior_discount ?? 0,
        expense: match?.expense ?? 0,
        pos_cash_on_hand: salesMetrics?.pos_cash_on_hand ?? match?.pos_cash_on_hand ?? 0,
        actual_cash_on_hand: match?.actual_cash_on_hand ?? 0,
        cash_goal: match?.cash_goal ?? 0,
        cash_needed_for_goal: match?.cash_needed_for_goal ?? 0,
        staff_cash_entries: staffEntries,
        staffCashEntries: staffEntries
      })

      while (targetRow.staff_cash_entries.length < 2) {
        targetRow.staff_cash_entries.push({
          staff_id: staffList.value[targetRow.staff_cash_entries.length]?.id || null,
          cash_on_hand: 0,
          gcash: 0
        })
      }
      while ((targetRow.staffCashEntries || []).length < 2) {
        targetRow.staffCashEntries.push({
          staff_id: staffList.value[(targetRow.staffCashEntries || []).length]?.id || null,
          cash_on_hand: 0,
          gcash: 0
        })
      }

      if (targetRow === newRow.value) {
        ensureNewRowStaffLength()
        updateNewRowTotals()
      } else if (targetRow === editingEntry.value) {
        updateEditTotals()
      }
    }

    const formatDate = (d) => {
      if (!d) return ''
      return new Date(d).toLocaleDateString()
    }

    const formatNumber = (n) => {
      const num = Number(n) || 0
      return num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })
    }

    const staffField = (entry, idx, key) => {
      const list = entry.staffCashEntries || []
      const item = list[idx]
      if (!item) return 0
      return item[key] || 0
    }

    const totalCoh = (entry) => {
      const list = entry.staffCashEntries || entry.staff_cash_entries || []
      return list.reduce((sum, s) => sum + (Number(s.cash_on_hand) || 0), 0)
    }

    const totalGcash = (entry) => {
      const list = entry.staffCashEntries || entry.staff_cash_entries || []
      return list.reduce((sum, s) => sum + (Number(s.gcash) || 0), 0)
    }

    const calcTotalSales = (entry) => {
      const totalG = totalGcash(entry)
      const totalC = totalCoh(entry)
      const sd = Number(entry.senior_discount) || 0
      const exp = Number(entry.expense) || 0
      return totalG + totalC + sd + exp
    }

    const getPreviousNeed = (dateStr) => {
      const key = dateKey(dateStr)
      if (!key) return 0
      const target = new Date(key)
      const prevEntry = dailySales.value
        .filter((e) => {
          const d = new Date(e.record_date)
          return d < target
        })
        .sort((a, b) => new Date(b.record_date) - new Date(a.record_date))[0]
      return Number(prevEntry?.cash_needed_for_goal) || 0
    }

    const calcSalesNeeded = (entry) => {
      const pos = Number(entry.total_sales) || 0
      const prevNeed = getPreviousNeed(entry.record_date)
      return (salesGoal.value - pos) + prevNeed
    }

    const formatDay = (d) => {
      if (!d) return ''
      return new Date(d).toLocaleDateString(undefined, { weekday: 'short' })
    }

    const cashShort = (entry) => {
      const goal = Number(entry.cash_goal) || 0
      const actual = Number(entry.actual_cash_on_hand) || 0
      return goal - actual
    }

    const isInRange = (entryDate) => {
      if (viewMode.value === 'all') return true
      const d = new Date(entryDate)
      const base = new Date(baseDate.value)
      base.setHours(0, 0, 0, 0)

      if (viewMode.value === 'daily') {
        return dateKey(d) === dateKey(base)
      }
      if (viewMode.value === 'weekly') {
        const start = new Date(base)
        start.setDate(base.getDate() - base.getDay())
        start.setHours(0, 0, 0, 0)
        const end = new Date(start)
        end.setDate(start.getDate() + 6)
        end.setHours(23, 59, 59, 999)
        return d >= start && d <= end
      }
      if (viewMode.value === 'monthly') {
        const start = new Date(base.getFullYear(), base.getMonth(), 1)
        const end = new Date(base.getFullYear(), base.getMonth() + 1, 0)
        end.setHours(23, 59, 59, 999)
        return d >= start && d <= end
      }
      return true
    }

    const filteredSales = computed(() => {
      let data = dailySales.value || []
      data = data.filter((entry) => isInRange(entry.record_date))
      return data
    })

    const paginatedSales = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return filteredSales.value.slice(start, end)
    })

    const totalColumn = (key) => {
      const sum = filteredSales.value.reduce((acc, entry) => {
        switch (key) {
          case 'staff_coh_0':
            return acc + (Number(staffField(entry, 0, 'cash_on_hand')) || 0)
          case 'staff_coh_1':
            return acc + (Number(staffField(entry, 1, 'cash_on_hand')) || 0)
          case 'staff_gcash_0':
            return acc + (Number(staffField(entry, 0, 'gcash')) || 0)
          case 'staff_gcash_1':
            return acc + (Number(staffField(entry, 1, 'gcash')) || 0)
          case 'senior_discount':
            return acc + (Number(entry.senior_discount) || 0)
          case 'expense':
            return acc + (Number(entry.expense) || 0)
          case 'total_gcash':
            return acc + (Number(totalGcash(entry)) || 0)
          case 'total_coh':
            return acc + (Number(totalCoh(entry)) || 0)
          case 'total_sales':
            return acc + (Number(calcTotalSales(entry)) || 0)
          case 'pos_cash_on_hand':
            return acc + (Number(entry.pos_cash_on_hand) || 0)
          case 'actual_cash_on_hand':
            return acc + (Number(entry.actual_cash_on_hand) || 0)
          case 'kulang_remit':
            return acc + (Number(entry.total_cash_on_hand - entry.actual_cash_on_hand) || 0)
          case 'short':
            return acc + (Number(entry.total_sales - entry.pos_cash_on_hand) || 0)
          case 'sales_needed':
            return acc + (Number(calcSalesNeeded(entry)) || 0)
          default:
            return acc
        }
      }, 0)
      return sum
    }

    const startEdit = async (entry) => {
      await fetchDailySales()
      const fresh = dailySales.value.find((e) => e.id === entry.id) || entry
      editingId.value = fresh.id
      editingEntry.value = JSON.parse(JSON.stringify(fresh))
      if (!editingEntry.value.staffCashEntries) {
        editingEntry.value.staffCashEntries = editingEntry.value.staff_cash_entries || []
      }
      editingEntry.value.record_date = dateKey(editingEntry.value.record_date)
      while (editingEntry.value.staffCashEntries.length < 2) {
        editingEntry.value.staffCashEntries.push({
          staff_id: staffList.value[editingEntry.value.staffCashEntries.length]?.id || null,
          cash_on_hand: 0,
          gcash: 0
        })
      }
      await prefillRowFromDate(editingEntry.value.record_date, editingEntry.value)
      updateEditTotals()
    }

    const editingStaff = (idx) => {
      if (!editingEntry.value) return { cash_on_hand: 0, gcash: 0 }
      if (!editingEntry.value.staffCashEntries) {
        editingEntry.value.staffCashEntries = []
      }
      while (editingEntry.value.staffCashEntries.length <= idx) {
        editingEntry.value.staffCashEntries.push({
          staff_id: staffList.value[editingEntry.value.staffCashEntries.length]?.id || null,
          cash_on_hand: 0,
          gcash: 0
        })
      }
      return editingEntry.value.staffCashEntries[idx]
    }

    const updateEditTotals = () => {
      if (!editingEntry.value) return
      const wrap = { staffCashEntries: editingEntry.value.staffCashEntries }
      editingEntry.value.total_gcash = totalGcash(wrap)
      editingEntry.value.total_cash_on_hand = totalCoh(wrap)
      editingEntry.value.total_sales = calcTotalSales(editingEntry.value)
      editingEntry.value.cash_needed_for_goal = calcSalesNeeded(editingEntry.value)
    }

    const saveEdit = async () => {
      if (!editingEntry.value) return
      updateEditTotals()
      saving.value = true
      const token = localStorage.getItem('token')
      const payload = {
        record_date: editingEntry.value.record_date,
        total_sales: editingEntry.value.total_sales,
        total_cash_on_hand: editingEntry.value.total_cash_on_hand,
        total_gcash: editingEntry.value.total_gcash,
        senior_discount: editingEntry.value.senior_discount,
        expense: editingEntry.value.expense,
        pos_cash_on_hand: editingEntry.value.pos_cash_on_hand,
        actual_cash_on_hand: editingEntry.value.actual_cash_on_hand,
        cash_goal: editingEntry.value.cash_goal,
        cash_needed_for_goal: calcSalesNeeded(editingEntry.value),
        staff_cash_entries: editingEntry.value.staffCashEntries.map((s) => ({
          staff_id: s.staff_id,
          cash_on_hand: s.cash_on_hand || 0,
          gcash: s.gcash || 0
        }))
      }
      const { error } = await updateDailySales(editingId.value, payload, token)
      saving.value = false
      if (error.value === null) {
        editingId.value = null
        editingEntry.value = null
        await fetchDailySales()
      }
    }

    const cancelEdit = () => {
      editingId.value = null
      editingEntry.value = null
    }

    const deleteEntry = async (id) => {
      const token = localStorage.getItem('token')
      const { error } = await deleteDailySales(id, token)
      if (error.value === null) {
        await fetchDailySales()
      }
    }

    onBeforeMount(async () => {
      isStaffOnly.value = store.state.isUserStaff && !store.state.isUserAdmin || (localStorage.getItem('role') === 'Staff')
      await fetchStaff()
      await fetchSettings()
      await fetchDailySales()
    })

    watch(
      () => newRow.value.record_date,
      async (val) => {
        if (addingRow.value) {
          if (!dailySalesLoaded.value) {
            await fetchDailySales()
          }
          await prefillRowFromDate(val)
        }
      }
    )

    watch(
      () => editingEntry.value?.record_date,
      async (val) => {
        if (editingId.value && editingEntry.value) {
          if (!dailySalesLoaded.value) {
            await fetchDailySales()
          }
          await prefillRowFromDate(val, editingEntry.value)
        }
      }
    )

    watch([itemsPerPage, viewMode, baseDate], () => {
      currentPage.value = 1
    })

    return {
      dailySales,
      staffList,
      loading,
      saving,
      addingRow,
      newRow,
      startAddRow,
      saveRow,
      cancelRow,
      formatDate,
      formatNumber,
      staffField,
      staffName,
      formatDay,
      cashShort,
      shortfallClass,
      staffLabels,
      totalCoh,
      totalGcash,
      updateNewRowTotals,
      isStaffOnly,
      startEdit,
      editingId,
      editingEntry,
      saveEdit,
      cancelEdit,
      deleteEntry,
      newRowStaff,
      editingStaff,
      calcTotalSales,
      salesGoal,
      calcSalesNeeded,
      viewMode,
      baseDateInput,
      itemsPerPage,
      currentPage,
      filteredSales,
      paginatedSales,
      totalColumn
    }
  }
}
</script>

<style scoped>
.page {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100vh;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.filters {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
