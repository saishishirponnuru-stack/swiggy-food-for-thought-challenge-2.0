<script lang="ts">
  import { parseMenuCSV } from '#lib/domain/csv.ts';
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  let rows = $state<ReturnType<typeof parseMenuCSV>>([]),
    reason = $state(''),
    message = $state(''),
    busy = $state(false);
  async function read(e: Event) {
    message = '';
    rows = [];
    try {
      const file = (e.currentTarget as HTMLInputElement).files?.[0];
      if (file) rows = parseMenuCSV(await file.text());
    } catch (e) {
      message = (e as Error).message;
    }
  }
  async function apply() {
    busy = true;
    try {
      const result = await act('menu_import', { rows, reason });
      message = `Imported ${result.rows} authorized demo rows in one transaction.`;
      rows = [];
      await refreshAll();
    } catch (e) {
      message = (e as Error).message;
    }
    busy = false;
  }
</script>

<details class="panel" style="margin-top:28px">
  <summary style="cursor:pointer;font-weight:800;min-height:44px">
    Review and import a menu CSV
  </summary>
  <p class="muted">
    Updates existing item IDs for this outlet. Stock means currently available units after holds.
    All rows are committed together; image keys must already belong to this outlet's registered
    local asset set. Use the food editor for options, dietary details and hours.
  </p>
  <a class="text-link" href="/templates/menu-import.csv" download>
    Download editable CSV example
  </a><label class="field">
    CSV file · up to 60 KB<input type="file" accept=".csv,text/csv" onchange={read} />
  </label>{#if rows.length}<p class="notice">
      {rows.length} rows validated. Review these replacements before applying.
    </p>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Item</th><th>Price · paise</th><th>Available stock</th><th>Station</th></tr>
        </thead><tbody>
          {#each rows as row (row.id)}<tr>
              <td>{row.name}</td><td>{row.price}</td><td>{row.stock}</td><td>{row.station}</td>
            </tr>{/each}
        </tbody>
      </table>
    </div>
    <label class="field">
      Authorized change reason<input bind:value={reason} minlength="5" maxlength="200" />
    </label><button class="primary" disabled={busy || reason.trim().length < 5} onclick={apply}>
      Apply reviewed demo changes
    </button>{/if}{#if message}<p class="notice" role="status">{message}</p>{/if}
</details>
