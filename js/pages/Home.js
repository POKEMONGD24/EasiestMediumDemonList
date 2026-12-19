
import { fetchEditors } from '../content.js';
import { store } from '../main.js';

const roleIconMap = {
    owner: 'crown',
    admin: 'user-gear',
    helper: 'user-shield',
    dev: 'code',
    trial: 'user-lock',
};
export default {
data: () => ({
    editors: [],
    changelog: [],
    loading: true,
    currentPage: 1,
    itemsPerPage: 10,
    roleIconMap,
    store,
    search: '',
    pageJump: '',
    activeEllipsis: '',
    error: '',
}),

computed: {
    filteredChangelog() {
        const query = this.search.trim().toLocaleLowerCase();

        if (!query) return this.changelog;

        return this.changelog.filter(entry =>
            (entry.level || '').toLocaleLowerCase().includes(query)
        );
    },
    watch: {
    search() {
        this.currentPage = 1;
    },

    pageCount(nextPageCount) {
        if (this.currentPage > nextPageCount) {
            this.currentPage = nextPageCount;
        }
    },
},
    pageCount() {
        return Math.max(
            1,
            Math.ceil(this.filteredChangelog.length / this.itemsPerPage)
        );
    },

    paginatedChangelog() {
        const start = (this.currentPage - 1) * this.itemsPerPage;

        return this.filteredChangelog.slice(
            start,
            start + this.itemsPerPage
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
            return [1, 'ellipsis', total - 4, total - 3, total - 2, total - 1, total];
        }

        return [
            1, 'ellipsis',
            current - 1, current, current + 1,
            'ellipsis-end', total
        ];
    },
},
async mounted() {
    const [editors, changelog] = await Promise.all([
        fetchEditors(),
        fetch('/data/_changelog.json')
            .then(r => {
                if (!r.ok) throw new Error('Changelog unavailable');
                return r.json();
            })
            .catch(() => [])
    ]);

    this.editors = editors || [];

    this.changelog = Array.isArray(changelog)
        ? changelog.slice().sort((a, b) =>
            (b.date || '').localeCompare(a.date || '') ||
            (b.id || 0) - (a.id || 0)
        )
        : [];

    this.loading = false;
},

    methods: {
        formatDate(date) {
            if (!date) return '';
            return date.split('-').reverse().join('/');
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

        goToPage(page) {
            this.currentPage = Math.max(
                1,
                Math.min(this.totalPages, page)
            );
        },
    },

    template: `
        <main class="page-home" v-if="!loading">

            <div class="home-container">

                <section class="text-container">
                    <h1>
                        Welcome to the
                        <span class="text">EMDL</span>!
                    </h1>

                    <hr class="divider">

                    <p>
                        Welcome to the Easiest Medium Demon List!
                        A community-driven ranking of the easiest
                        Medium Demons in Geometry Dash.

                        The list is based on player opinions and
                        is not an objective measurement of difficulty.
                    </p>
                </section>

<section class="changelog-container">
    <h2>
        Changelog
        <hr class="divider">
    </h2>

    <ol class="home-changelog">
        <li v-for="entry in paginatedChangelog" :key="entry.id">
            <p>
                <span class="change-date">
                    {{ formatDate(entry.date) }}
                </span>

                <strong>{{ entry.level }}</strong>

                {{ getDescription(entry) }}
            </p>
        </li>
    </ol>

    <div class="pagination">
        <button class="btn"
            :disabled="currentPage === 1"
            @click="goToPage(currentPage - 1)">
            Previous
        </button>

        <span class="page-number">
            {{ currentPage }} / {{ totalPages }}
        </span>

        <button class="btn"
            :disabled="currentPage === totalPages"
            @click="goToPage(currentPage + 1)">
            Next
        </button>
    </div>
</section>

            </div>

            <aside class="side-container">

                <section class="weekly-container">

                    <h2>
                        Weekly Demon
                        <hr class="divider">
                    </h2>

                    <div class="weekly-placeholder">
                        <span>Coming soon</span>
                    </div>

                    <p class="type-label-md">
                        The weekly featured demon will appear here.
                    </p>

                </section>

                <section class="meta-container">

                    <h2>
                        Staff
                        <hr class="divider">
                    </h2>

                    <ol class="home-staff">
                        <li v-for="editor in editors" :key="editor.name">
<img
    :src="'/assets/' + roleIconMap[editor.role] + (store.dark ? '-dark' : '') + '.svg'"
    :alt="editor.role"
>
                            <a
                                v-if="editor.link"
                                class="type-label-lg"
                                :href="editor.link"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {{ editor.name }}
                            </a>

                            <p v-else>{{ editor.name }}</p>
                        </li>
                    </ol>
                </section>

            </aside>

        </main>

        <main v-else class="home-loading">
            <p>Loading homepage...</p>
        </main>
    `,
};
