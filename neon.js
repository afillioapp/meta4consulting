import { neon } from "@neondatabase/serverless";
// Same shape as the D1 binding worker.js uses: DB.prepare(sql).bind(...values).run()
export const toPg = (sql) => {
  let n = 0;
  return sql.replace(/\?/g, () => "$" + ++n);
};
export const DB = {
  prepare(sql) {
    const run = (...args) =>
      neon(process.env.DATABASE_URL).query(toPg(sql), args);
    return {
      run: () => run(),
      bind: (...args) => ({ run: () => run(...args) }),
    };
  },
};
