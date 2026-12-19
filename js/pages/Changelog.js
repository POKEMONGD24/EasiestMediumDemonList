import { changelogEntries } from '../changelog.js';
export default {
    data: () => ({
        entries: [],
        search: '',
        currentPage: 1,
        pageSize: 10,
        pageJump: '',
        activeEllipsis: '',
        loading: true,
        error: '',
    }),
computed: {
    filteredEntries() {
        const query = this.search.trim().toLocaleLowerCase();
        if (!query) return this.entries;

        return this.entries.filter(entry =>
            (entry.level || '').toLocaleLowerCase().includes(query)
        );
    },
    paginationItems() {
    const total = this.pageCount;
    const current = this.currentPage;

    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    if (current <= 4) {
        return [1, 2, 3, 4, 5, 'ellipsis', total];
    }

    if (current >= total - 3) {
        return [
            1, 'ellipsis',
            total - 4, total - 3, total - 2, total - 1, total
        ];
    }

    return [
        1, 'ellipsis',
        current - 1, current, current + 1,
        'ellipsis-end', total
    ];
},

    pageCount() {
        return Math.max(
            1,
            Math.ceil(this.filteredEntries.length / this.pageSize)
        );
    },

    paginatedEntries() {
        const start = (this.currentPage - 1) * this.pageSize;
        return this.filteredEntries.slice(
            start,
            start + this.pageSize
        );
    },
},
    watch: {
        search() {
            this.currentPage = 1;
        },
        pageCount(nextPageCount) {
            if (this.currentPage > nextPageCount) this.currentPage = nextPageCount;
        },
    },
    async mounted() {
        try {
            const response = await fetch('/data/_changelog.json', { cache: 'no-store' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            this.entries = Array.isArray(data)
                ? data.slice().sort((a, b) =>
                    (b.date || '').localeCompare(a.date || '') ||
                    (b.id || 0) - (a.id || 0)
                )
                : [];
        } catch (error) {
            this.error = 'Could not load changelog history. Please try again later.';
            console.error('Failed to load changelog:', error);
        } finally {
            this.loading = false;
        }
    },
    methods: {
formatDate(date) {
    if (!date) return 'Unknown date';
    return date.split("-").reverse().join("-");
},

description(entry) {
    const from = entry.fromRank;
    const to = entry.toRank;
    
const position = (entry.aboveLevel && entry.belowLevel)
    ? ` below ${entry.aboveLevel} and above ${entry.belowLevel}`
    : entry.aboveLevel
        ? ` below ${entry.aboveLevel}`
        : entry.belowLevel
            ? ` above ${entry.belowLevel}`
            : '';

if (entry.action === 'Placed') {
    return `placed at #${to}${position}.`;
}

if (entry.action === 'Removed') {
    return `removed from #${from}.`;
}

if (entry.action === 'Moved') {
    return `moved from #${from} to #${to}${position}.`;
}

if (entry.action === 'Promoted') {
    return `has been moved to #${to}${entry.toList ? ` on the ${entry.toList}` : ''}${position} due to promotion.`;
}

if (entry.action === 'Demoted') {
    return `has been moved to the ${entry.toList || 'Legacy List'} due to demotion.`;
}

    return entry.detail || 'List updated.';
},
        togglePageJump(ellipsis) {
    this.activeEllipsis =
        this.activeEllipsis === ellipsis ? '' : ellipsis;
    this.pageJump = '';
},

jumpToPage() {
    const page = Number(this.pageJump);

    if (Number.isInteger(page) && page >= 1 && page <= this.pageCount) {
        this.goToPage(page);
        this.activeEllipsis = '';
        this.pageJump = '';
    }
},
        goToPage(page) {
            this.currentPage = Math.min(this.pageCount, Math.max(1, page));
        },
    },
    template: `
        <main class="page-changelog">
            <section class="changelog-panel">
                <div class="changelog-heading">
                    <h1>Changelog</h1>
                    <p>Backtracking unfinished, please use the spreadsheet instead. Shameless copy of TMDL.</p>
                </div>

                <label class="changelog-search-label" for="changelog-search">Search level history</label>
                <input
                    id="changelog-search"
                    class="changelog-search"
                    type="search"
                    v-model="search"
                    placeholder="Search levels by name..."
                    autocomplete="off"
                />
                <p class="changelog-count">
                    {{ filteredEntries.length }} {{ filteredEntries.length === 1 ? 'change' : 'changes' }}
                    <template v-if="search"> for “{{ search }}”</template>
                </p>

                <div v-if="loading" class="changelog-message">Loading changelog…</div>
                <div v-else-if="error" class="changelog-message changelog-error">{{ error }}</div>
                <div v-else-if="filteredEntries.length === 0" class="changelog-message">
                    {{ search ? 'No changelogs found for this level.' : 'No changes have been recorded yet. Future list updates will appear here.' }}
                </div>

                <ol v-else class="changelog-entries">
                    <li v-for="entry in paginatedEntries" :key="entry.id" class="changelog-entry"> 
                        <div class="changelog-entry-line"> 
                           <time class="changelog-date" :datetime="entry.date">{{ formatDate(entry.date) }}
                           </time> <p><strong>{{ entry.level }}</strong> {{ description(entry) }}</p> 
                        </div> 
                    </li>
                </ol>

<nav v-if="!loading && !error && pageCount > 1" class="changelog-pagination" aria-label="Changelog pages">
    <button
        class="changelog-page-button"
        :disabled="currentPage === 1"
        @click="goToPage(currentPage - 1)"
    >← Previous</button>

    <template v-for="item in paginationItems" :key="item">
        <button
            v-if="typeof item === 'number'"
            class="changelog-page-button"
            :class="{ 'is-active': currentPage === item }"
            :aria-current="currentPage === item ? 'page' : null"
            @click="goToPage(item)"
        >{{ item }}</button>

        <span v-else class="changelog-ellipsis">
            <button
                class="changelog-page-button"
                @click="togglePageJump(item)"
            >...</button>

            <form
                v-if="activeEllipsis === item"
                class="changelog-page-jump"
                @submit.prevent="jumpToPage"
            >
                <input
                    v-model="pageJump"
                    type="number"
                    min="1"
                    :max="pageCount"
                    placeholder="Page"
                    aria-label="Page number"
                    required
                />
                <button class="changelog-page-button" type="submit">Go</button>
            </form>
        </span>
    </template>

    <button
        class="changelog-page-button"
        :disabled="currentPage === pageCount"
        @click="goToPage(currentPage + 1)"
    >Next →</button>
</nav>
    `,
};
