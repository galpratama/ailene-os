import { hkTransformationCase as hk } from "@/lib/biz-hutama-karya";

export default function HutamaKaryaWorkdaysBIZ() {
  return (
    <>
      <section className="band forest" aria-labelledby="sum-h">
        <div className="wrap">
          <div className="sec-head">
            <p className="kicker">Rangkuman</p>
            <h2 id="sum-h">±1.300 jam itu setara ±160 hari kerja.</h2>
            <p>
              Kira-kira tujuh setengah bulan kerja satu orang, setiap tahun.
              Selain menekan biaya, yang kembali adalah waktu dan ketepatan:
              dokumen tidak bolak-balik direvisi, tenggat tidak terlewat, dan
              penilaian memakai aturan yang sama.
            </p>
          </div>
          <div
            className="cal"
            role="img"
            aria-label="160 kotak, satu kotak satu hari kerja, diwarnai menurut fungsi HC"
          >
            {hk.impacts.flatMap((impact) =>
              Array.from({ length: impact.days }, (_, i) => (
                <i
                  key={`${impact.id}-${i}`}
                  className={`d f-${impact.id}`}
                  aria-hidden="true"
                />
              )),
            )}
          </div>
          <div className="cal-legend">
            {hk.impacts.map((impact) => (
              <span key={impact.id}>
                <i className={`d f-${impact.id}`} aria-hidden="true" />
                {impact.name} · {impact.days} hari
              </span>
            ))}
          </div>
          <p className="small mt-3.5 !text-v2-caption-on-forest">
            Satu kotak = satu hari kerja (8 jam). Perkiraan per tahun dari waktu
            sebelum dan sesudah memakai alat yang dibangun peserta.
          </p>
        </div>
      </section>
      <section className="band tight" aria-labelledby="rep-h">
        <div className="wrap">
          <div className="rep">
            <div>
              <p className="kicker">Yang paling penting</p>
              <h2 id="rep-h">Dibangun satu orang, dipakai satu divisi.</h2>
            </div>
            {hk.scale.map((item) => (
              <div className="rep-i" key={item.value}>
                <b>{item.value}</b>
                <p>{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
