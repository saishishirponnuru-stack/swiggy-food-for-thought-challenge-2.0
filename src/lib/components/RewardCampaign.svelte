<script lang="ts">
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  import { money } from '#lib/domain/model.ts';
  let { campaigns } = $props();
  let message = $state(''),
    busy = $state(false);
  async function save(event: SubmitEvent, id: string) {
    event.preventDefault();
    busy = true;
    const form = new FormData(event.currentTarget as HTMLFormElement);
    try {
      await act('reward_campaign', {
        campaign_id: id,
        active: form.has('active'),
        welcome: Number(form.get('welcome')),
        earn_bps: Number(form.get('earn_bps')),
        redeem_bps: Number(form.get('redeem_bps')),
        max_redeem: Number(form.get('max_redeem')),
        funding_limit: Number(form.get('funding_limit')),
        reason: String(form.get('reason')),
      });
      message = 'Campus campaign updated with an audit record.';
      await refreshAll();
    } catch (error) {
      message = (error as Error).message;
    }
    busy = false;
  }
</script>

<section>
  <h2>Campus Rewards campaigns</h2>
  <p class="notice">
    Fictional merchant-funded credits. These are proposed Campus benefits, not official Swiggy
    commercial terms. Already-held benefits remain valid.
  </p>
  {#each campaigns as campaign (campaign.id)}<form
      class="panel"
      onsubmit={(event) => save(event, campaign.id)}
    >
      <h3>{campaign.title}</h3>
      <p>{money(campaign.issued)} of {money(campaign.funding_limit)} issued in simulated value.</p>
      <div class="form-grid">
        <label class="field">
          Welcome credits<input
            name="welcome"
            type="number"
            min="0"
            max="5000"
            value={campaign.welcome}
            required
          />
        </label><label class="field">
          Earn rate · basis points<input
            name="earn_bps"
            type="number"
            min="0"
            max="1000"
            value={campaign.earn_bps}
            required
          />
        </label><label class="field">
          Maximum bill share · basis points<input
            name="redeem_bps"
            type="number"
            min="0"
            max="2000"
            value={campaign.redeem_bps}
            required
          />
        </label><label class="field">
          Per-order maximum · credits<input
            name="max_redeem"
            type="number"
            min="0"
            max="10000"
            value={campaign.max_redeem}
            required
          />
        </label><label class="field">
          Total funding cap · credits<input
            name="funding_limit"
            type="number"
            min={campaign.issued}
            value={campaign.funding_limit}
            required
          />
        </label><label class="field">
          Change reason<input name="reason" minlength="5" maxlength="200" required />
        </label><label class="check-field">
          <input name="active" type="checkbox" checked={campaign.active} />Accept new benefits
        </label>
      </div>
      <button class="primary" disabled={busy}>Save rewards campaign</button>
    </form>{/each}{#if message}<p role="status" class="notice">{message}</p>{/if}
</section>
