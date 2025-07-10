<template>
    
    <div class="d-flex flex-row align-items-center">
    <label for="entriesPerPage" class="me-2" style="font-size: 13px;">Show</label>
    <select :value="itemsPerPage" @change="$emit('update-items', parseInt($event.target.value))" id="entriesPerPage" class="form-select form-select-sm me-3" style="width: auto;">
        <option :value="5">5</option>
        <option :value="10">10</option>
        <option :value="25">25</option>
        <option :value="50">50</option>
    </select>
    </div>
    <input
        :value="searchQuery"
        type="text"
        class="form-control w-25"
        placeholder="Search"
        @input="$emit('update-search', $event.target.value)"
    />
</template>


<script>

export default {
    name: "Pagination",
    props: {
        itemsPerPage: {
            type: Number
        },
        searchQuery: {
            type: String,
        }
    },
    emit: ['update-search', 'update-items']
}
</script>

<style></style>